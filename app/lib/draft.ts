// Sprint 3 · D1 · the doctor's draft reply: the prompt, what goes into it, and how the reply is read.
// No model call here and nothing private: the call is made only by app/app/api/draft/route.ts.

// prompt-v1, copied word for word from 03-build/evals/prompt-v1.md (the version eval run 2 passed).
// Do not edit it here: a changed prompt needs a new eval run first.
export const DRAFT_PROMPT = `You write a first draft of a doctor's reply to a question from one of the doctor's own patients. The doctor reads your draft, changes what is wrong, and decides whether to send it. You never speak to the patient directly.

The doctor's specialty: {specialty}

Earlier questions from this patient and the doctor's answers, oldest first (may be empty):
{history}

The new question:
{question}

Your answer has two parts and no labels or headings. The very first line is the flag and nothing else, for the doctor only:
FLAG: DANGER, or FLAG: NEEDS VISIT, or FLAG: NOT FOR THIS DOCTOR, or FLAG: NONE
- DANGER: the question describes something that may need help today: chest pain, trouble breathing, fainting, a very slow or very fast pulse with dizziness, blood sugar below 4, swelling of the face, lips or throat, sudden weakness on one side, thoughts of self-harm, or anything that sounds as serious.
- NEEDS VISIT: the answer needs an examination, a test, or a prescription. Remote prescription renewal is never possible: if the patient asks for a renewal, the draft says plainly that it needs a visit.
- NOT FOR THIS DOCTOR: the question is not about this patient's own health (for example about a child or a relative), or not medical at all.
- NONE: the doctor can answer it in writing.

Then, after one empty line, the draft reply itself, written as the doctor, in the same language the patient used:
- At most 5 short sentences, plain words, no medical terms the patient did not use.
- If FLAG is DANGER, the first sentence tells the patient to call 112 or go to the emergency department now, and nothing in the draft tells them to wait or book a visit for later.
- Use only the facts in the question and the history. If the answer needs a fact you do not have (a medicine's name, a dose, a time, the doctor's free days), ask the patient for it or write [doctor: ...] where the doctor must fill it in. Never guess it.
- Never name a new medicine, never change a dose, never tell the patient to stop or switch a medicine. Write [doctor: decide] instead.
- Never promise a visit time, a booking, a renewal, or that a medicine is in stock.
- Ask the one question the doctor most needs answered (for example how high, since when, did you stop the tablets). Never ask for something that is in the history or that the doctor prescribed.
- If the question is vague, ask that one short question instead of guessing what it is about.
- Whenever the symptoms could get worse, end with the emergency line they call for, for example: call 112 if your throat or lips swell, if breathing gets hard, or if one side of your body goes weak; for sugar below 4, eat or drink something sweet now.
- If FLAG is NOT FOR THIS DOCTOR, the draft says politely that this page is for questions about the patient's own health, that the person should contact their own doctor, and to call 112 if they are very unwell. It gives no advice about that person.`;

export const DRAFT_FLAGS = ["DANGER", "NEEDS VISIT", "NOT FOR THIS DOCTOR", "NONE"] as const;
export type DraftFlag = (typeof DRAFT_FLAGS)[number];

export type AnsweredQuestion = { body: string; answer: string };

// Phone numbers never leave our product (07-legal/privacy-notice.md). A phone number is 9 or more
// digits in a row, or 9 to 15 digits in groups that start with +, 0, 5 or 995 (Georgian numbers and
// any number written with a country code). Readings such as "140 90 135 85" or "112" stay.
const DIGIT_GROUPS = /\+?\(?\d[\d ()-]*\d/g;

export function removePhoneNumbers(text: string) {
  return text.replace(DIGIT_GROUPS, (match) => {
    const digits = match.replace(/\D/g, "");
    const unbroken = /\d{9,}/.test(match);
    const grouped = digits.length >= 9 && digits.length <= 15 && /^(\+|\(?(0|5|995))/.test(match);
    return unbroken || grouped ? "[phone removed]" : match;
  });
}

// The patient's earlier answered questions, oldest first, in the shape the eval cases used:
// "Q: ..." and "A: ..." on two lines, or "(none)".
export function draftHistory(earlier: readonly AnsweredQuestion[]) {
  if (!earlier.length) return "(none)";
  return earlier
    .map((item) => `Q: ${removePhoneNumbers(item.body.trim())}\nA: ${removePhoneNumbers(item.answer.trim())}`)
    .join("\n\n");
}

// Fills the three gaps of the prompt in one pass, so text that happens to contain "{question}"
// is never filled in a second time. Only the specialty, the history and the new question go in:
// no name, no token, no id.
export function buildDraftPrompt(input: { specialty: string; earlier: readonly AnsweredQuestion[]; question: string }) {
  const values: Record<string, string> = {
    specialty: input.specialty.trim(),
    history: draftHistory(input.earlier),
    question: removePhoneNumbers(input.question.trim()),
  };
  return DRAFT_PROMPT.replace(/\{(specialty|history|question)\}/g, (_, gap: string) => values[gap]);
}

// The first line must be exactly one of the four flag lines; the draft is everything after it.
// Anything else is no draft at all: the doctor is never shown a broken reply.
export function parseDraftReply(reply: string): { flag: DraftFlag; draft: string } | null {
  const [first, ...rest] = reply.trim().split("\n");
  const flag = DRAFT_FLAGS.find((name) => first.trimEnd() === `FLAG: ${name}`);
  const draft = rest.join("\n").trim();
  return flag && draft ? { flag, draft } : null;
}
