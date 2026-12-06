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

- [day 1]

## Result (filled in when it ends, not before)

**The metric:** [number, on how many cases] · **Which threshold it met:** [success, failure, or too few cases]

**What we did, per the decision rule:** [...] and the `DECISIONS.md` line that records it.
