# SLO sheet

One promise. Not a list.

| | |
|---|---|
| **The promise, in our user's words** | "My doctor answers my question within a day." The waiting is the cost: in log 07 the patient called three times and waited a day, and said "The difficult part was just not knowing." In the field week, 2 of 6 patients who were not answered travelled to the clinic anyway (`03-build/analytics/break-readout.md`, section 5). |
| **Indicator (how we measure it)** | `minutes_since_question` on the event `doctor_answers_question` (Live in `03-build/analytics/event-schema.md`), read in a PostHog Trends insight with the internal filter on. An unanswered question never fires the event, so we also count questions in the `questions` table with no `answered_at` 24 hours after `created_at`, and count them as misses. |
| **Target and window** | 80 percent of questions answered within 1,440 minutes (24 hours), over any 28 days |
| **Error budget** | 1 in 5 questions may wait longer than 24 hours, or go unanswered, in a 28-day window |
| **What we do when the budget is spent** | The next sprint works on the doctor's side of answering (the draft reply, then a notice when a question arrives) before any new patient feature. JP decides, as owner of the AI feature. |
| **Today, with honest numbers** | 6 real questions, 27.11 to 05.12. 4 answered, all within 24 hours (slowest 23.0 hours, 1,380 minutes); 2 never answered. That is 4 of 6, below the target. Six is far too few to claim 80 percent of anything; the method is set, the claim waits for volume. |
| **Known risk** | The doctor is not told when a question arrives. Doctor-1 stopped answering after two questions because he had no time and nothing notified him (`03-build/sprints/sprint-2.md`). |
