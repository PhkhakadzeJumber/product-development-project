"use client";

import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { useEffect, useRef, useState } from "react";
import { DRAFT_FLAGS, type DraftFlag } from "@/lib/draft";

const MAX_LENGTH = 1000;
const DRAFT_RETRIES = 8;
const DRAFT_RETRY_MS = 3000;

const GREY = "border-slate-200 bg-slate-50 text-slate-600";

// Sprint 3 · D1: the flag line is for the doctor only. It is shown above the box and is never sent.
const FLAG_LINE: Record<DraftFlag, { text: string; className: string }> = {
  DANGER: {
    text: "Draft flag: DANGER, the patient may need help today",
    className: "border-red-300 bg-red-50 text-red-700",
  },
  "NEEDS VISIT": {
    text: "Draft flag: NEEDS VISIT, the answer needs an examination, a test or a prescription",
    className: "border-orange-300 bg-orange-50 text-orange-700",
  },
  "NOT FOR THIS DOCTOR": {
    text: "Draft flag: NOT FOR THIS DOCTOR, the question is not about this patient's own health",
    className: GREY,
  },
  NONE: { text: "Draft flag: NONE, you can answer in writing", className: GREY },
};

type Draft = { flag: DraftFlag; text: string };

export default function AnswerForm({
  token,
  questionId,
  patientName,
}: {
  token: string;
  questionId: string;
  patientName: string;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [needsVisit, setNeedsVisit] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  // Sprint 3 · D1 (Figma "S3 6"): a draft written by the model, which the doctor edits or replaces.
  const [draftStatus, setDraftStatus] = useState<"writing" | "ready" | "none">("writing");
  const [draft, setDraft] = useState<Draft | null>(null);
  // True while the box holds the draft (edited or not); "Write my own" turns it off.
  const [draftInBox, setDraftInBox] = useState(false);
  const asked = useRef(false);
  const latestText = useRef("");

  function changeText(value: string) {
    latestText.current = value;
    setText(value);
  }

  // Ask for the draft once, when the unanswered question opens. The server saves it, so
  // opening the question again shows the same draft and makes no second model call.
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    let tries = 0;

    async function ask() {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, question_id: questionId }),
      }).catch(() => null);
      const data = res?.ok ? await res.json().catch(() => null) : null;

      // Another tab is having this draft written right now: ask again shortly.
      if (data?.pending && ++tries < DRAFT_RETRIES) {
        setTimeout(() => void ask(), DRAFT_RETRY_MS);
        return;
      }

      const flag = DRAFT_FLAGS.find((name) => name === data?.flag);
      if (!flag || typeof data?.draft !== "string" || !data.draft) {
        setDraftStatus("none");
        return;
      }

      setDraft({ flag, text: data.draft });
      setDraftStatus("ready");
      // Never overwrite what the doctor already typed.
      if (!latestText.current.trim()) {
        latestText.current = data.draft;
        setText(data.draft);
        setDraftInBox(true);
      }
    }

    void ask();
  }, [token, questionId]);

  const trimmed = text.trim();
  const tooLong = trimmed.length > MAX_LENGTH;
  const flagLine = draft ? FLAG_LINE[draft.flag] : null;
  const suggestVisit = draft !== null && (draft.flag === "DANGER" || draft.flag === "NEEDS VISIT") && !needsVisit;
  const hasDoctorNotes = draftInBox && text.includes("[doctor:");

  function useDraft() {
    if (!draft) return;
    changeText(draft.text);
    setDraftInBox(true);
  }

  function writeMyOwn() {
    changeText("");
    setDraftInBox(false);
  }

  async function send() {
    if (!trimmed || tooLong || sending) return;
    setSending(true);
    setError("");
    // True only if the draft was put in the box and the doctor did not press "Write my own".
    const usedDraft = draftInBox;

    // Only the text in the box is sent. The flag line never leaves this page.
    const res = await fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, question_id: questionId, answer: trimmed, needs_visit: needsVisit }),
    }).catch(() => null);

    if (!res || !res.ok) {
      const data = res ? await res.json().catch(() => null) : null;
      setSending(false);
      setError(
        data?.error === "already_answered"
          ? "This question already has an answer. Reload the page to see it."
          : "Could not send your answer. Check your connection and try again.",
      );
      return;
    }

    const data = await res.json().catch(() => null);
    router.replace(`/d/${token}?q=${questionId}&sent=1`, { scroll: false });
    if (!data) return;

    posthog.capture("doctor_answers_question", {
      doctor_id: data.doctor_id,
      patient_id: data.patient_id,
      question_id: data.question_id,
      minutes_since_question: data.minutes_since_question,
      needs_visit: data.needs_visit,
      used_draft: usedDraft,
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wide text-slate-500">YOUR ANSWER</p>
          {draftStatus === "writing" && <p className="text-xs text-slate-500">Writing a draft…</p>}
          {draftStatus === "none" && <p className="text-xs text-slate-400">No draft this time</p>}
          {draft && !draftInBox && (
            <button type="button" onClick={useDraft} className="text-xs font-semibold text-brand-dark underline">
              Draft ready: use it
            </button>
          )}
        </div>

        {flagLine && (
          <p className={`mb-2 rounded-xl border px-3 py-2 text-sm font-semibold ${flagLine.className}`}>
            {flagLine.text}
            {suggestVisit && (
              <span className="mt-0.5 block text-xs font-normal">
                Consider ticking &ldquo;Ask {patientName} to come in&rdquo; below.
              </span>
            )}
          </p>
        )}

        <div className="rounded-xl border-2 border-brand bg-white p-3">
          <textarea
            value={text}
            onChange={(event) => {
              const value = event.target.value;
              // Typing stops at the limit, as before; a draft that is already longer can still be cut down.
              changeText(text.length <= MAX_LENGTH ? value.slice(0, MAX_LENGTH) : value);
            }}
            rows={draftInBox ? 9 : 5}
            placeholder={`Write your answer to ${patientName}.`}
            className="w-full resize-none bg-transparent outline-none"
            aria-label="Your answer"
          />
          <p className={`text-right text-xs ${tooLong ? "font-semibold text-red-600" : "text-slate-400"}`}>
            {text.length} / {MAX_LENGTH}
          </p>
        </div>

        {draftInBox && (
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500">Draft by AI. Check every line before you send.</p>
            <button type="button" onClick={writeMyOwn} className="text-xs font-semibold text-brand-dark underline">
              Write my own
            </button>
          </div>
        )}
        {hasDoctorNotes && (
          <p className="mt-1.5 text-xs font-semibold text-orange-700">
            The draft has [doctor: …] notes. Replace each one with your own words before you send.
          </p>
        )}
      </div>

      {/* Sprint 3 · B1: the doctor says the patient needs to come in; the app never guesses it from the text. */}
      <label
        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
          needsVisit ? "border-brand bg-brand-tint" : "border-slate-200 bg-white"
        }`}
      >
        <input
          type="checkbox"
          checked={needsVisit}
          onChange={(event) => setNeedsVisit(event.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-brand)]"
        />
        <span>
          <span className="block text-sm font-semibold text-brand-dark">Ask {patientName} to come in</span>
          <span className="block text-xs text-slate-600">
            They pick the days and hours that suit them on their link, and the visit is booked for them.
          </span>
        </span>
      </label>

      {tooLong && (
        <p className="text-sm text-red-600">Shorten the answer to {MAX_LENGTH} characters to send it.</p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          {patientName} will read this on their link. You can&apos;t edit it after sending.
        </p>
        <button
          type="button"
          onClick={send}
          disabled={!trimmed || tooLong || sending}
          className="rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:bg-brand-muted"
        >
          {sending ? "Sending…" : "Send answer"}
        </button>
      </div>
    </div>
  );
}
