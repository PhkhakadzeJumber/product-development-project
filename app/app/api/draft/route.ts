import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { buildDraftPrompt, parseDraftReply } from "@/lib/draft";

// Sprint 3 · D1 · the doctor's draft reply. The model is called here, on the server, and
// nowhere else: ANTHROPIC_API_KEY lives in app/.env.local and in Vercel's settings only.

// Decision Wk11 (DECISIONS.md): the drafts come from Claude Haiku 5.5, to keep the cost per
// draft low. Eval run 2 passed on Claude Opus 5.5 (03-build/evals/results/run-2.md), not on
// Haiku. If the drafts need it, set DRAFT_MODEL=claude-opus-5-5 in Vercel (no code change),
// or run the eval again on Haiku. No fallback model: a failed call means no draft.
const MODEL = process.env.DRAFT_MODEL || "claude-haiku-5-5";
const EFFORT = "medium";
// The draft itself is about 5 short sentences. On this model the limit also counts the
// model's own thinking, so it is set well above the draft; a reply that still hits it
// is cut off and is not shown.
const MAX_TOKENS = 2000;
const TIMEOUT_MS = 20_000;

export const maxDuration = 30;

// One call, no retry: a retry could pay for, and send, the same question twice.
async function askModel(prompt: string) {
  const client = new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 0 });
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    output_config: { effort: EFFORT },
    messages: [{ role: "user", content: prompt }],
  });
  // A refusal or a cut-off reply is not a draft.
  if (response.stop_reason !== "end_turn") return "";
  return response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
}

// What went wrong, without the question, the reply or the key.
function failureKind(error: unknown) {
  if (error instanceof Anthropic.APIConnectionTimeoutError) return "timeout";
  if (error instanceof Anthropic.AuthenticationError) return "authentication";
  if (error instanceof Anthropic.RateLimitError) return "rate limit";
  if (error instanceof Anthropic.APIConnectionError) return "connection";
  if (error instanceof Anthropic.APIError) return `status ${error.status}`;
  return "unexpected error";
}

type Saved = { draft_flag: string | null; draft_text: string | null };

// An empty draft_text means the model was asked and gave nothing usable.
function saved(row: Saved) {
  return NextResponse.json(row.draft_text ? { draft: row.draft_text, flag: row.draft_flag } : { draft: null, flag: null });
}

const noDraft = () => NextResponse.json({ draft: null, flag: null });

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const token = typeof payload?.token === "string" ? payload.token : "";
  const questionId = payload?.question_id != null ? String(payload.question_id) : "";

  const [doctor] = await sql`select id, specialty from doctors where token = ${token}`;
  if (!doctor) {
    return NextResponse.json({ error: "invalid_link" }, { status: 404 });
  }

  // Only the doctor's own question, and only while it has no answer. Otherwise nothing is called.
  const [question] = await sql`
    select patient_id, body, answer is not null as answered, draft_flag, draft_text
    from questions where id::text = ${questionId} and doctor_id = ${doctor.id}`;
  if (!question) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (question.answered) {
    return NextResponse.json({ error: "already_answered" }, { status: 409 });
  }

  // Asked before: the saved draft, and no second call.
  if (question.draft_text !== null) return saved(question as Saved);

  // No key (for example on a machine without one): the doctor writes their own answer, as before.
  if (!process.env.ANTHROPIC_API_KEY) return noDraft();

  // Two opens at once make one call: only the request that sets draft_created_at asks the model.
  // A mark older than a minute with no draft is a call that died, and can be taken over.
  const [claim] = await sql`
    update questions
    set draft_created_at = now()
    where id::text = ${questionId} and doctor_id = ${doctor.id} and answer is null and draft_text is null
      and (draft_created_at is null or draft_created_at < now() - interval '1 minute')
    returning draft_created_at::text as claimed_at`;

  if (!claim) {
    const [current] = await sql`
      select draft_flag, draft_text from questions where id::text = ${questionId} and doctor_id = ${doctor.id}`;
    if (current && current.draft_text !== null) return saved(current as Saved);
    // Another request is writing it now: the page asks again in a moment.
    return NextResponse.json({ draft: null, flag: null, pending: true });
  }

  // This patient's earlier answered questions to this doctor, oldest first. Never the new question.
  const earlier = (await sql`
    select body, answer from questions
    where patient_id = ${question.patient_id} and doctor_id = ${doctor.id} and answer is not null
      and id::text <> ${questionId}
      and created_at < (select created_at from questions where id::text = ${questionId})
    order by created_at asc, id asc`) as { body: string; answer: string }[];

  // Specialty, history and question only: no name, no token, no id; phone numbers removed.
  const prompt = buildDraftPrompt({ specialty: doctor.specialty, earlier, question: question.body });

  let reply: string;
  try {
    reply = await askModel(prompt);
  } catch (error) {
    // Give the mark back, so a later open can try again. Log the kind of failure only.
    await sql`
      update questions set draft_created_at = null
      where id::text = ${questionId} and draft_text is null and draft_created_at::text = ${claim.claimed_at}`;
    console.error("draft: model call failed:", failureKind(error));
    return noDraft();
  }

  // A reply without a proper flag line is saved as "no draft", so the model is still asked only once.
  const parsed = parseDraftReply(reply);
  const [row] = await sql`
    update questions
    set draft_flag = ${parsed?.flag ?? null}, draft_text = ${parsed?.draft ?? ""}
    where id::text = ${questionId} and doctor_id = ${doctor.id} and draft_text is null
    returning draft_flag, draft_text`;
  if (row) return saved(row as Saved);

  const [current] = await sql`
    select draft_flag, draft_text from questions where id::text = ${questionId} and doctor_id = ${doctor.id}`;
  return current ? saved(current as Saved) : noDraft();
}
