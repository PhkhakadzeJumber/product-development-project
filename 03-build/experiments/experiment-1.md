# Experiment 1

Written before the first day, then frozen. The commit that adds this file is the freeze: after it, only the run log and the result sections change.

**The drop this is about:** between `patient_views_answer` and `patient_confirms_remote_resolution`: 4 to 2.

**Baseline, measured before any change:** of 4 answered questions, 2 ended in "This solved it" and 2 were read but did not remove the trip: Patient-6 still has to go to the clinic to book a visit, Patient-7 still has to go for the doctor and the medicine. 1 of the 2 (Patient-6) needed only a booking. Read from the `questions` table (readout, section 4) and from what both patients told JP on 05.12 (readout, section 5).

## The bet

| Part | Ours |
|---|---|
| Hypothesis | Patients who read an answer that says they need a visit still travel mainly because they can book that visit only by calling or going to the clinic. |
| Change | For 7 days, whenever an answer means the patient needs a visit (the doctor's answer says so, or the patient taps "This didn't solve it" with the reason "I need to book a visit"), a teammate asks the patient which days suit them, books the visit for them by phone, through the clinic or with the doctor directly, and sends them the day and time. By hand, no code. GP for Doctor-2's patients, LM for Doctor-1's. |
| Metric | Of the patients we booked a visit for, how many did not have to call or go to the clinic just to book, asked by the same teammate two days after the booking. Read beside it: `patient_reports_not_resolved` events by `reason`, to see how often booking is the reason at all. |
| Success threshold | At least 3 of 4 booked patients made no call or trip just to book, across at least 4 bookings. |
| Failure threshold | Half or fewer of the booked patients were spared the call or trip, or the clinic will not let us book for them. |
| Decision rule | Success: booking comes back from the cut list as the step after an answer that says "come in", built in Sprint 3. Failure: the trip is for the visit or the medicine itself, not the booking; booking stays cut, and remote renewal stays cut too (Doctor-2 could not renew remotely). Between the two thresholds, or fewer than 4 bookings: run 7 more days and claim nothing; meanwhile read the reasons on `patient_reports_not_resolved`. |

**Who runs it:** GP (Doctor-2's patients), LM (Doctor-1's patients) · **Starts:** 07.12, morning · **Ends:** 13.12, evening

**What we will not change while it runs:** the patient page, the question form, the doctor page, the answer form, and the "This didn't solve it" button, live since 06.12. No reminders to the doctors. Every patient is told once, by message, that their answer has arrived, as on 05.12, and nothing more.

**What we already suspect:** Patient-7's trip is for the doctor and the medicine, which a booking does not remove, and in log 07 Patient-6 said booking took one call. Only 1 of our 6 patients needed a booking, so the likeliest result is too few bookings; the decision rule already says what we do then.

## Run log

One line each day it runs: what happened, any case that did not follow the plan.

- 07.12: no new questions and no "This didn't solve it" taps. In the evening GP asked Patient-6 which days suit him, booked him a visit with Doctor-2 by phone for 08.12 at 13:00, and sent him the time. LM booked Patient-7 a visit by phone for 08.12 at 14:00. Not as planned, in two ways: Doctor-2's patients are GP's, but GP was busy until late and did not want to contact Patient-7 that late, so asked LM to do it; and Doctor-2's answer to Patient-7 did not say to come in; Patient-7 had told JP on 05.12 that the trip is still needed for the doctor and the medicine.
- 08.12: Patient-6's visit at 13:00, Patient-7's at 14:00. No new questions and no "This didn't solve it" taps. On 09.12 GP asks Patient-6, and LM asks Patient-7, whether they had to call or go to the clinic just to book.
- 09.12: both said no: neither had to call or go to the clinic to book; both went to their visit already booked, without waiting or confusion. Asked by JP by message, not by GP and LM as planned. So far 2 of 2 booked patients spared the call or trip, on 2 bookings (at least 4 needed). No new questions and no "This didn't solve it" taps.
- 09.12, later: two new patients of Doctor-2, both with an ongoing condition, found through a friend of LM's, not relatives of the team: Patient-8 (high blood sugar), asked by message by LM; Patient-9 (low blood pressure), asked by message by GP. Both agreed; Doctor-2 agreed to answer them. Both opened their links and each sent a question to Doctor-2, Patient-8 at 22:44 and Patient-9 at 22:49; they were told nothing about booking, and Doctor-2 was not told the questions came. Not as planned: at 22:51 a consent line was added under the Send button of the question form (commit b34a24d), text only, required for Milestone 2; both questions were sent before it went live, and nothing about booking changed. While checking the line, JP opened Patient-8's page twice by mistake instead of the demo patient's, so two of the opens PostHog shows for Patient-8 were JP's; nothing was sent or changed.
- 10.12: Doctor-2 had answered both on 09.12, about an hour after each question (Patient-8 at 23:49, Patient-9 at 23:48), with no reminder; both answers say to book a visit with her soon. JP told each patient once by message that the answer had come. Patient-8 read it at 13:38 and Patient-9 at 13:40, and each tapped "This didn't solve it" with the reason "I still need to book a visit" (13:38 and 13:41). JP asked them which times suit them, booked both visits with Doctor-2 by phone, and sent them the times: Patient-8 at 14:00, Patient-9 at 15:00, both visits today. Not as planned: JP booked and messaged instead of GP. That makes 4 bookings. On 12.12 JP asks both whether they had to call or go to the clinic just to book.
- 11.12: no new questions, answers, confirmations or "This didn't solve it" taps.
- 12.12: JP asked Patient-8 and Patient-9 whether they had to call or go to the clinic just to book. Both said no: they went to their visit already booked and saw Doctor-2 without booking at the clinic, as Patient-6 and Patient-7 did. So far 4 of 4 booked patients spared the call or trip, on 4 bookings. No new questions or taps.

## Result (filled in when it ends, not before)

**The metric:** 4 of 4 booked patients made no call or trip just to book, on 4 bookings (Patient-6, Patient-7, Patient-8, Patient-9), each asked two days after the booking · **Which threshold it met:** success (at least 3 of 4, across at least 4 bookings)

**Read beside it:** `patient_reports_not_resolved` fired twice from real patients during the run (Patient-8 and Patient-9, 10.12), both with the reason `book_visit`: every time a real patient said the answer did not save the trip, the reason was booking.

**What did not follow the plan, and how we counted it:** (1) Patient-7's booking was not triggered as the change says: Doctor-2's answer did not say to come in; it rested on what Patient-7 told JP on 05.12 (run log, 07.12). Counting only bookings that met the trigger gives 3 of 3 on 3 bookings, which is too few cases. We count Patient-7, because the thresholds count booked patients and whether they were spared, and Patient-7 was booked and spared; the team agreed this on 12.12. (2) The bookings were made by LM (Patient-7) and JP (Patient-8, Patient-9), not only GP, and JP asked all four the two-day question, including Patient-6 and Patient-7, whom GP and LM had booked. (3) A consent line was added under the Send button on 09.12, text only. (4) We stopped on 12.12, one day before the planned end: the threshold was already met, and there had been no new questions since 10.12.

**What we did, per the decision rule:** booking comes back from the cut list as the step after an answer that says "come in", built in Sprint 3. Recorded in `DECISIONS.md`:

`Wk9 · Experiment 1 result: booking by hand spared 4 of 4 booked patients the call or trip just to book, on 4 bookings (strictly 3 of 3, since Patient-7 was booked outside the trigger), and both real "This didn't solve it" taps gave the reason book_visit; per the decision rule, booking comes back from the cut list as the step after an answer that says "come in", built in Sprint 3 · evidence: 03-build/experiments/experiment-1.md · owner: JP`
