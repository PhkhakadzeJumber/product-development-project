# Moat statement

Started from `Lab-11/templates/moat-statement.md`.

**The rule:** three pieces of evidence from our own repo per claim. Fewer than three: "Hypothesis:" in front.

## Claim 1

**Patients ask on MediBook because the link comes from their own doctor, and they come back to that doctor on it.** Kind: trust. The trust is in a doctor the patient already sees, not in a stranger on an app.

| # | Path or dashboard insight | What it shows, with the count |
|---|---|---|
| 1 | `04-gtm/financials/unit-economics.md`, section 3 (Activate) | 8 of 8 patients who got a link to their own doctor sent a question, 27.11 to 09.12 |
| 2 | `03-build/sprints/sprint-3.md`, R1 (22.12) | Patient-5 asked the same doctor again, three weeks after the first question went unanswered, then asked for a visit 3 minutes after the answer |
| 3 | `04-gtm/pricing-test.md`, section 7 | 3 of 5 patients asked gave a date in January to pay 10 GEL a month to keep asking their doctor |

Label: claim. The numbers are small, and we say so on the slide. The trust belongs to the doctor: a rival with the same doctor's patients would get it too.

## Claim 2

**Our drafts are tested on the questions our own patients really sent.** Kind: trust. The model is not the advantage, since anyone can call it; the eval set built from real questions, and what doctors did with the drafts, are.

| # | Path or dashboard insight | What it shows, with the count |
|---|---|---|
| 1 | `03-build/evals/eval-set.md` | 20 cases, 6 of them the field-week questions exactly as patients typed them |
| 2 | `03-build/evals/results/run-2.md` | Code checks 20 of 20 (flag 12 of 20 in run 1), judge 12 of 20 (run 1: 9), no zero-tolerance failure |
| 3 | `03-build/sprints/sprint-3.md`, R1 (22.12) | The first real draft, for Patient-5, was flagged DANGER with 112 first; Doctor-1 edited it and sent it |

Label: claim, with a weak spot we name first: the judge passed only 12 of 20, and the live drafts run on Claude Haiku 5.5, which the eval did not test (`DECISIONS.md`, Wk11).

## Claim 3

**Hypothesis: once a clinic's reception books its visits in MediBook, the clinic's schedule lives there, and leaving costs the clinic that schedule.** Kind: switching cost, for the clinic rather than the patient.

| # | Path or dashboard insight | What it shows, with the count |
|---|---|---|
| 1 | `03-build/sprints/sprint-3.md`, W1 | The polyclinic receptionist (logs 08, 09) booked a visit inside the patient's window herself on the demo Visits tab and said: "I can definetely handle it myself, yes. It is simple." |
| 2 | `03-build/sprints/sprint-3.md`, R1 (22.12) | Doctor-1 booked a real patient's visit in the Visits tab without our help, 5 minutes after the request |
| 3 | `03-build/experiments/experiment-1.md` | 4 bookings, all made by our team by phone, not by the clinic in MediBook: the schedule still lives at the clinic |

Label: hypothesis. Pieces 1 and 2 show the clinic is willing to book in MediBook; none shows it depends on it. Today the clinic's schedule is its registry book and phone (logs 05, 09), and that is the switching cost that protects them, not us.

## Every hypothesis, and how it becomes a claim

| Hypothesis | What we would need to see | Who looks | By when |
|---|---|---|---|
| The clinic's schedule in MediBook makes leaving costly | Reception books at least 10 real visits in MediBook in Sprint 4, and the receptionist or the doctor says they would not go back to the book and the phone for those patients | JP | End of Sprint 4 |

## The question a judge will ask

"Why won't a bigger company copy this?" They could copy the link in a week. What they could not copy quickly is the doctor's own patients asking on a link the doctor gave them, with drafts tested on those patients' real questions (claims 1 and 2), and, if Sprint 4 shows it, a clinic whose visits are booked in MediBook (claim 3, still a hypothesis).
