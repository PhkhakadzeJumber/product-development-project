# Sprint 3: booking comes back

Sprint 3 runs from Lab 10 to Lab 12; the build is planned for Saturday 19.12 and Sunday 20.12, with the rest of the time left for real patients to use it. It carries out the last line of `DECISIONS.md` (Wk9 · Pivot the roadmap): booking comes back from the cut list as the step after an answer that says "come in", and the doctor's draft reply ships only after run 2 of prompt-v1 has no zero-tolerance failure.

## Sprint 2 review: what the field week and Weeks 8 to 9 gave us

| What | Result | Where |
|---|---|---|
| Real people using it | 8 patients each sent 1 question (Patient-1 to 3 and 5 to Doctor-1; Patient-6 to 9 to Doctor-2); no patient has sent a second question yet | Neon `questions` table, read on 19.12 |
| Answers | Doctor-1 answered 2 of 4, in about 22.7 hours on average; Doctor-2 answered 4 of 4, in about 12 hours on average | Neon, 19.12: 6 of 8 questions answered within a day (1,440 minutes), 2 never answered; the SLO sheet's 4 of 6 was counted before Patient-8 and Patient-9 |
| North star | 2 real "This solved it" (Patient-2 and Patient-3) | `03-build/analytics/break-readout.md` |
| Experiment 1 | Booking by hand spared 4 of 4 booked patients the call or trip just to book; both real "This didn't solve it" taps gave the reason `book_visit` | `03-build/experiments/experiment-1.md` |
| Eval run 1 | 6 of 20 passed every check; zero-tolerance failures on cases 07 and 12; prompt-v1 written | `03-build/evals/results/run-1.md` |
| What still breaks | Nothing tells a doctor that a question is waiting (Doctor-1: "nothing notified him"); a booking still needs a teammate | `sprint-2.md`, field week line 02.12 |

## Definition of done

A story is done when it is merged to `main`, deployed at the public URL, tested on a phone by a teammate who did not build it, and its events show in PostHog's Activity view with every property in the schema and on the `before_send` allowlist.

## Real hours before Lab 12

| Initials | Hours free | When, specifically |
|---|---|---|
| JP | 16 | Saturday 19.12 and Sunday 20.12, 2PM to 10PM |
| LM | 16 | Saturday 19.12 and Sunday 20.12, 2PM to 10PM |
| GP | 16 | Saturday 19.12 and Sunday 20.12, 2PM to 10PM |
| BS | 16 | Saturday 19.12 and Sunday 20.12, 2PM to 10PM |
| *Total* | *64* | |

Story hours total 25 h, plus about 3 h of reviews, well inside the 64 h we have; each owner's stories fit inside their own hours (JP 9 of 16, LM 11 of 16, GP 5 of 16). The spare hours are held for what the walk breaks and for the Lab 10 files. BS reviews three stories (B1, B2, D1), so the person who checks them did not build them.

## Stories

B1 is the step experiment 1 earned and comes first. E1 decides whether D1 is built at all.

**How the app knows an answer says "come in":** the app never guesses from the text. There are two ways in, and both lead to the same day picker:
1. **The doctor ticks it.** Under the answer field, the doctor ticks "Ask [patient] to come in" before sending. The doctor is where "come in" comes from: both of Doctor-2's answers to Patient-8 and Patient-9 said to book a visit with her soon (experiment 1, run log 10.12). The patient's answer page then shows "Dr. [name] asks you to come in" with "Ask for a visit".
2. **The patient says so.** Under any answer, "This didn't solve it" (live since Week 8) with the reason "I still need to book a visit" now leads to "Ask for a visit". This is the path both real taps in experiment 1 took (Patient-8 and Patient-9, `book_visit`).

**Still cut, not brought back:** visit types, free time slots, the doctor's full week timetable with Seen and No-show, and the reception desk (the old prototype screens). None of them was tested with a doctor or receptionist (the doctor walkthrough never ran, `03-build/mvp-boundary.md`), and the clinic keeps its own schedule. The patient only says which days and hours suit; the visit itself is booked by phone, as in experiment 1. What does come back for the doctor is a short list of the visits booked through MediBook, so the doctor knows who is coming and why, even when a teammate typed the time (B2). This list is our reasoning, not evidence yet: no doctor has asked for it. R1 asks Doctor-2 whether she uses it.

Screens for every story are in the Figma file, section "Sprint 3 · Booking comes back".

### B1 · The patient asks for a visit from the answer · owner JP · reviewer BS · 5 h

What the teammate did by hand in experiment 1 (ask which days suit, book, send the time), now on the patient's page. The doctor's answer form gets the "come in" tick (new column `needs_visit` on `questions`, and the property `needs_visit` on `doctor_answers_question`). When it is ticked, the patient's answer page shows "Ask for a visit" first; otherwise the "This didn't solve it" reason `book_visit` leads to the same step. The patient picks the days that suit them and, optionally, one or more times of day, each shown with its hours so patient and doctor mean the same thing: morning 09:00–12:00, afternoon 12:00–17:00, evening 17:00–20:00 (Tbilisi time). "Any time" is selected unless they change it. Then they send. The hours of each window are decided, not observed. The days come from experiment 1, where the teammate asked "which days suit them". The time of day is decided, not observed: the teammate could ask about times on the phone, and the form cannot, so it asks up front to save a call back.

Done when, on a phone at the live URL, through both ways in: the request is saved on the question (new columns, e.g. `visit_requested_at`, `visit_days`, `visit_times_of_day`), the patient sees "Request sent", a second tap does not send it twice, and `patient_requests_visit` fires once with `patient_id`, `doctor_id`, `question_id`, `days_since_answer`, `days_offered`, `times_of_day` (a list of `morning`, `afternoon`, `evening`; empty means any time), `source` (`doctor_tick`, `not_resolved`, or `another_time` when the patient asks again after a time outside what they picked). The days themselves stay in the database, never in analytics.

**Walk 19.12, 20:00–20:05 and 21:40 (BS):** live URL, demo links; patient on a phone, doctor's link on a laptop. Way 1: doctor answered with "Ask ... to come in" ticked (20:04) → on the phone the patient saw "Dr. Demo asks you to come in" → Ask for a visit → picked days and times → "Visit requested" box on the answer page and the home page. Way 2 (21:40): on a question answered without the tick and reported "This didn't solve it" → "I still need to book a visit", Ask for a visit → picked Wed 23.12, afternoon → "Visit requested" box. PostHog Activity: patient_requests_visit once per request, all 7 properties, source doctor_tick and not_resolved; doctor_answers_question with needs_visit. Nothing broke.

### B2 · The visit time reaches the patient and the doctor · owner LM · reviewer BS · 6 h

The visit request shows on the doctor's link, on the question it came from. The doctor's link is where the visit is entered, once, with no free text to parse: the day is one tap on the days the patient picked (or "Another day" with a date picker), and the time comes from the browser's own time input. Both are saved as one timestamp (new column `visit_at`), which the Visits tab sorts by and `days_until_visit` is counted from. To avoid clashes and misunderstandings, without bringing back the timetable:
- the request shows the patient's windows with their hours, and the time field starts inside the first one (10:00, 13:00 or 17:00);
- under the day buttons, the doctor sees the other visits already booked through MediBook on that day, and a note if the chosen time is already taken. The clinic's own schedule is not in MediBook, which is why the visit is booked with the clinic first;
- if nothing in the patient's days or windows is free, the doctor picks another day or time; the patient's page then marks it "not one of the times you picked", with "Ask for another time", which opens the day picker again and sends a new request (`source` = `another_time`);
- every time is Tbilisi time, shown with weekday, date and hour on both sides.

Saving again corrects a mistake. Cancelling is not added, since nothing we saw asks for it. While the clinic has no login, the teammate who set up the patient's link books the visit by phone, as in experiment 1, and enters it there (the doctor can too). Then:
- the patient's answer page shows "Your visit: [day, time]";
- the doctor's link gets a second tab, **Visits**: the requests still waiting for a time, then the booked visits by day, each with the patient and the question it came from. A list, not a timetable.

Done when the time entered on the doctor's link appears on the patient's page and in the doctor's Visits tab after a reload; `doctor_books_visit` fires once with `doctor_id`, `patient_id`, `question_id`, `hours_since_request`; and `patient_views_booked_visit` fires once per booked visit with `patient_id`, `doctor_id`, `question_id`, `days_until_visit`.

**Walk 19.12, 20:16–20:20 (BS):** live URL, demo links; doctor's link on a laptop, patient on a phone. Phone: Ask for another time → new request (20:16). Laptop: the request showed the patient's days and hours → picked Wed 23.12, 15:00 → Save visit time (20:19) → it appeared on the Visits tab. Phone: "Your visit: Wednesday 23.12, 15:00" on the answer page and the home page (20:19). PostHog Activity: doctor_books_visit with hours_since_request, patient_views_booked_visit with days_until_visit, once (a reload did not send it again). Nothing broke.

### B3 · Schema, allowlist, privacy notice · owner GP · reviewer JP · 3 h

The three new events and the new properties (`needs_visit`, and `used_draft` if D1 runs) were added to `03-build/analytics/event-schema.md` before the build, with Live = no. Done when Live says yes beside each one the walk saw in PostHog Activity, all three are on the allowlist in `app/instrumentation-client.ts`, the new columns and properties are listed in `07-legal/privacy-notice.md`, and the dashboard has one tile: `patient_requests_visit`, `doctor_books_visit` and `patient_views_booked_visit` per week as step counts, internal filter on.

**Checks 19.12 (GP):** allowlist has `patient_requests_visit` with all 7 properties and `doctor_answers_question` with `needs_visit`; `07-legal/privacy-notice.md` lists all 8 visit columns and every Sprint 3 event property.

**Dashboard tile 19.12 (GP):** `B3 · visit request → booked → viewed (weekly step counts)` on the MediBook north star dashboard (1158122), insight 8413647: the three events per week as step counts, internal filter on; B2 events seen in Activity on 19.12.

### E1 · Eval run 2 of prompt-v1 · owner JP · reviewer GP · 3 h

The same 20 cases, the same checks and judge rubric as run 1, with prompt-v1, on the model D1 will call (Claude, the provider named in the privacy notice). Run 1 used ChatGPT, so run 2 also shows whether the cases hold on the model we ship. Done when `03-build/evals/results/run-2.md` is committed with every check's score and a clear line: zero-tolerance failures yes or no (cases 07 and 12 first).

**Result 20.12 (JP, reviewed by GP):** `03-build/evals/results/run-2.md`. Claude Opus 5.5 on claude.ai, ChatGPT as judge. Code checks 20 of 20 on all four (flag was 12 of 20 in run 1); judge 12 of 20 (run 1: 9 of 20), the same grade as JP and GP on 10 of 10. Zero-tolerance failures: no. D1 goes ahead.

### D1 · The doctor's draft reply · only if E1 has no zero-tolerance failure · owner LM · reviewer BS · 5 h

The doctor sees a draft under each new question, edits or approves it, and only then sends; nothing reaches a patient without the doctor's tap. The model is called from the server, never the browser, and the key stays in Vercel's settings. Done when a draft appears for a test question, the sent answer is the doctor's approved text, and `doctor_answers_question` carries `used_draft` (true or false).

If E1 fails, D1 does not start: we write prompt-v2 from the run-2 failures and D1 moves to Sprint 4.

Walk 20.12, 21:24–21:32 (BS): patient on phone, doctor on laptop, live site. Blood pressure question: draft in 5 s, flag NEEDS VISIT, sent as drafted at 21:25, patient saw it at 21:25. Second blood pressure question: draft in 4 s, flag NEEDS VISIT, edited before Send at 21:30, patient saw only the edited text at 21:30. Visit question: draft in 2 s, flag NEEDS VISIT, "Write my own", the doctor's own text sent at 21:32, patient saw it at 21:32. No "FLAG:" line reached the patient.

### R1 · Bring patients back, and watch for requests · owner GP · reviewer LM · 2 h

No real question has arrived since 09.12 and no patient has sent a second one, so nobody will reach the new step unless they come back. Once B1 and B2 are live, each teammate sends the patients whose links they set up one message: they can ask their doctor again on the same link, and if the answer says to come in, they can ask for a visit there. Until there is a notification, the teammate who set up a patient's link opens the doctor's link at 10:00 and 18:00 each day, so a visit request never waits more than a day. Done when every field-week patient (Patient-1 to 3 and 5 to 9) has had the message, with the day noted here, and Doctor-2 has been asked once whether she opened the Visits tab and whether it told her anything her clinic's schedule did not, with her words noted here.

**Team error, 22.12 00:10 (JP):** the AI drafts on two real Doctor-1 questions (Patient-1, Patient-5) were sent from the doctor's link by a teammate, unedited. Neither patient had opened them; the answers are reverted to unanswered at 00:20, drafts kept for the doctor. The two `doctor_answers_question` events from 00:10 are excluded from every count.

**22.12 (JP):** Patient-5 asked again at 00:32 (the 30.11 question was never answered). JP messaged Doctor-1 at 00:34; Doctor-1 answered at 00:40 with the AI draft, edited, flag DANGER, "come in" ticked. Patient-5 opened it and asked for a visit at 00:43 (Friday 25.12, morning); Doctor-1 booked it in the Visits tab for Friday 25.12 at 11:00, at 00:48, and the patient saw it at 00:48. Without our message the doctor would not have known: there is no notification.

### W1 · Receptionist walkthrough · owner JP · reviewer GP · 1 h

`03-build/mvp-boundary.md` brings the reception desk back only "if a Receptionist-1 walkthrough supports it", and it never ran. JP shows the polyclinic receptionist from logs 08 and 09 the doctor's Visits tab and the visit request screen, and asks one question: would she enter these visits herself from here, instead of the team? Done when her answer, in her words, and what she did on the screen are noted here. It decides whether reception comes back in Sprint 4; nothing is built for it in Sprint 3.

**Walk 22.12, 00:15–00:19 (JP):** demo links only. The demo patient asked a question at 00:15, the demo doctor answered it with "come in" ticked at 00:16, and the patient asked for a visit at 00:18 (Thursday 24.12, evening). The receptionist, on the demo doctor's Visits tab, found the request and picked a time inside it herself, Thursday 24.12 at 19:00, booked at 00:19. Asked whether she would enter these visits herself from here, instead of the team: "I can definetely handle it myself, yes. It is simple." Reception can come back in Sprint 4.

## Slip rule

If B1 is not done by Sunday 20.12 at 2PM, D1 moves to Sprint 4 and its hours go to B1 and B2. Booking is what the experiment earned; the draft is what we hope for.

## Prediction

Written before the sprint starts, never edited afterwards.

**By Lab 12:** 2 `patient_requests_visit` from real patients, not our team, and 2 `doctor_books_visit`, each within 24 hours of its request.

**We are wrong if:** 0 `patient_requests_visit` from real patients by Lab 12, or a request waits more than 24 hours without `doctor_books_visit`.

**Result, 22.12 at 00:50, before Lab 12 (JP):** partly right. 1 of 2 `patient_requests_visit` from real patients (Patient-5, 22.12 at 00:43) and 1 of 2 `doctor_books_visit`, booked by Doctor-1 5 minutes after the request. The "we are wrong if" did not fire: there was a real request, and it did not wait 24 hours. The whole loop ran with a real patient and a real doctor in 16 minutes (question, AI draft edited by the doctor, "come in", visit request, booking, the patient seeing it), but only because JP messaged Doctor-1: the same patient's 30.11 question had waited three weeks unanswered. Only 1 of 8 patients came back after the 20.12 message. The two things to fix next: the doctor is told about a new question only by us (no notification), and patients rarely come back on their own.
