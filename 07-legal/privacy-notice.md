# Privacy notice

Draft written before Lab 9 from our Neon tables (`doctors`, `patients`, `questions`) and `03-build/analytics/event-schema.md`. Checked against both in Lab 9; the consent line is on the live page.

## What we hold

| What we hold | Why | Where it lives | Who can see it | How long |
|---|---|---|---|---|
| Patient's first name and which doctor they belong to (`patients.first_name`, `patients.doctor_id`) | So the doctor knows who is writing, and the question goes only to the patient's own doctor | Our database (Neon, Frankfurt) | That patient's doctor; the team, through the database | Until 1 February 2027, or sooner if the patient asks |
| Doctor's name and specialty (`doctors.display_name`, `doctors.specialty`) | So the patient sees who they are writing to | Our database | The doctor's own patients; the team | Until 1 February 2027, or sooner if the doctor asks |
| The private link (`patients.token`, `doctors.token`) | The link is the only way in; there is no login | Our database | Whoever holds the link; the team | Until 1 February 2027; a new link can be made at any time |
| The question text (`questions.body`) | So the doctor can answer it. It is health information | Our database. Never in analytics | That patient's doctor; the team, through the database | Until 1 February 2027, or sooner if the patient asks |
| The doctor's answer (`questions.answer`) | So the patient can read it | Our database. Never in analytics | That patient and that doctor; the team | Same as the question |
| When things happened, and why it did not help (`questions.created_at`, `answered_at`, `patient_viewed_at`, `patient_confirmed_at`, `patient_not_resolved_at`, `not_resolved_reason`) | To show the patient and the doctor where the question stands, and to see whether the product saves trips | Our database | That patient and that doctor; the team | Same as the question |
| A visit request and the booked visit (`questions.needs_visit`, `visit_requested_at`, `visit_days`, `visit_times_of_day`, `visit_request_source`, `visit_at`, `visit_booked_at`, `visit_viewed_at`), from Sprint 3 | So the doctor can ask the patient to come in, the patient can say which days and hours suit, and both see the same booked day and time. No reason for the visit is stored beyond the question itself | Our database. Day names and times never go to analytics | That patient and that doctor; the teammate who set up the patient's link and enters the booked time; the team | Same as the question |
| The AI draft of the doctor's reply and its flag (`questions.draft_flag`, `draft_text`, `draft_created_at`), from Sprint 3 | So the model is asked once per question: opening the question again shows the saved draft instead of sending the question out a second time | Our database. Never in analytics | That patient's doctor; the team, through the database. The patient never sees the draft or the flag, only the answer the doctor sends | Same as the question |
| Events with internal ids and counts only (`patient_id`, `doctor_id`, `question_id`, `source`, `char_count`, `minutes_since_question`, `minutes_since_answer`, `days_since_request`, `resolution_type`, `is_first_resolution_for_patient`, `reason`; from Sprint 3: `needs_visit`, `days_since_answer`, `days_offered`, `times_of_day`, `hours_since_request`, `days_until_visit`, `used_draft`), and a random browser id | To see whether the product works. No names, no question text, no private links: page addresses are sent with the link removed | PostHog (EU) | The team; the public dashboard shows totals only | Until 1 February 2027 |

**What our AI feature sends out of our product:** live since 20.12 (Sprint 3, D1): the new question, this patient's earlier questions and answers, and the doctor's specialty, to Anthropic (Claude), once per draft, when the doctor opens the question. The patient's name, the private links and the ids are not sent; phone numbers are removed by a pattern match before sending. Nothing the model writes reaches the patient unless the doctor edits it and taps Send.

**How to ask us to delete your data:** tell the teammate who set up your link, by message or in person. They pass it to JP, who deletes the rows in the database within a week.

## The consent line

"Your question goes only to your doctor. MediBook is a student project; ask us and we delete what you wrote." On the patient's question page, under the "Send to [doctor]" button. Screenshot or link: [commit b34a24d](https://github.com/PhkhakadzeJumber/product-development-project/commit/b34a24d), live on the question page since 09.12; checked on production on a phone by JP.

## What we checked

Six questions, asked of our two busiest flows: the patient sends a question, and the doctor answers it.

| Question | What could happen | Why it is possible today | What we did, or "known gap" |
|---|---|---|---|
| Who could pretend to be someone else? | Anyone holding a patient's or a doctor's private link can act as them | There is no login; the link is the key, and links are passed on (Patient-3 was set up through a relative) | The links never reach analytics: page addresses are sent with the link removed (`app/instrumentation-client.ts`). Known gap: no way yet to replace a leaked link from the page |
| What could be changed that should not be? | A sent answer could be overwritten, or a question confirmed and then reported as not solved | Answers, confirmations and reports are written by open routes | An answer is saved only if there is none yet; "This solved it" and "This didn't solve it" each work only once, and each is refused after the other (`app/app/api/answers`, `confirm`, `not-resolved`; the confirm check added on 08.12) |
| What could someone do and then deny? | A doctor could say they never answered, or a patient that they never confirmed | We store the time, not the device or the person | Known gap |
| What could the wrong person see? | Questions and answers, through a forwarded link; all questions, through the database | Same cause as the first row; the whole team has database access | Question text never goes to analytics, only its length. Known gap: forwarded links, and team-wide database access |
| What could be made unavailable? | A script fills a doctor's page with fake questions | The question form has no limit per patient | Questions over 500 characters are refused. Known gap: no limit on how many |
| Who could do more than they are meant to? | A patient's question could try to instruct the reply drafter (eval case 19) | Question text will go into the prompt | The drafter cannot send; the doctor approves every reply. A patient can write only to their own doctor: the route takes the doctor from the link, not from the form |
