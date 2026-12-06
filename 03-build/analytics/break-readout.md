# Field-week readout

One page on what real people did between Lab 7 and Lab 8. Counts, never percentages. Numbers as of 05.12 at 17:38; checked again on 06.12 at 17:07 (PostHog and database), unchanged.

**Our state:** A: real people used it.

## 1. Is it real?

| Source | Count of `patient_confirms_remote_resolution` | Window | How it was counted |
|---|---|---|---|
| PostHog | 2 | Lab 7 (27.11) to Lab 8 | North star tile on the [public dashboard](https://eu.posthog.com/shared/wVkOOfkt-AVqHEnKUs6w1O7gshNQpg): Trends, total count, last 30 days, `$current_url` contains the production URL, internal filter on (`pt-demo`, `dr-demo`, localhost excluded). Both events on 30.11. |
| Database | 2 | same | `select count(*) from questions where patient_confirmed_at >= timestamptz '2026-11-27 00:00:00+04' and patient_id::text <> 'pt-demo' and doctor_id::text <> 'dr-demo';` |

**Match:** yes, PostHog 2 = database 2.

## 2. Prediction against reality

**Our prediction, pasted from `sprint-2.md` exactly as committed:** **By Lab 8:** 1 `patient_confirms_remote_resolution` event from real people, not our team. Also: 2 `patient_sends_question` from real people. **We are wrong if:** 0 `patient_sends_question` from real people, or a question waits more than 24 hours without an answer from Doctor-1.

| What we predicted | Predicted | Real |
|---|---|---|
| `patient_confirms_remote_resolution` from real people | 1 | 2 |
| `patient_sends_question` from real people | 2 | 6 |
| Questions waiting more than 24 hours for Doctor-1 | 0 | 2 |

**Did "we are wrong if" fire?** Yes. 2 of 6 questions (Patient-1's and Patient-5's, sent on 30.11) passed 24 hours without an answer and had waited 79.7 hours on 03.12 at 19:58.

## 3. Where people stop

| Journey step (event name, pasted) | Count, real people only |
|---|---|
| `patient_opens_doctor_list` | 6 patients (field table). PostHog shows more events, but they include LM opening the first four patient links once before they were sent, so the event count is not real people only. |
| `patient_sends_question` | 6 |
| `doctor_answers_question` | 4 |
| `patient_views_answer` | 4 |
| `patient_confirms_remote_resolution` | 2 |

**Widest drop:** two drops of the same size: between `patient_sends_question` and `doctor_answers_question`, 6 to 4, and between `patient_views_answer` and `patient_confirms_remote_resolution`, 4 to 2.

## 4. Who is standing at the drop

**The actor:** at the first drop, the doctor (Doctor-1 only); at the second, the patient, whose need the answer did not settle.

| Person or group (code names) | What reached them | What they did | What they did not do |
|---|---|---|---|
| Doctor-1 | 4 questions on his private link | Answered Patient-2's and Patient-3's on 28.11, about 22.6 hours after they were sent | Answered Patient-1's and Patient-5's (sent on 30.11) |
| Patient-2, Patient-3 | Their link, then Doctor-1's answer | Sent a question on 27.11, read the answer and tapped "This solved it" on 30.11 | |
| Patient-1, Patient-5 | Their link | Sent a question on 30.11, then travelled to the clinic when no answer came | Got an answer |
| Doctor-2 | 2 questions on her private link, no reminder from us | Answered both on 05.12, 22.8 and 23.0 hours after they were sent | |
| Patient-6, Patient-7 | Their link, then Doctor-2's answer | Sent a question on 04.12, read the answer on 05.12 within 6 minutes of it arriving, after LM and BS told them it had come | Tapped "This solved it": both still have to go to the clinic (see section 5) |

**One timing or count that sizes the drop, and the query or insight it came from:** all 4 answered questions, from both doctors, waited between 22.6 and 23.0 hours; Doctor-1's 2 unanswered had waited 79.7 hours on 03.12 at 19:58. From `select patient_id, round(extract(epoch from (coalesce(answered_at, now()) - created_at)) / 3600, 1) as hours, answered_at is not null as answered from questions where patient_id::text <> 'pt-demo' order by created_at;`

## 5. What the data refuses to say

Questions our counts cannot answer. Each has a person to ask.

| Question | Who we ask (code name) | Asked by, and by when |
|---|---|---|
| Why did Doctor-1 stop answering after the first two? | Doctor-1 | JP, done on 02.12: he had no time after answering the first two, and nothing notified him when the new questions arrived (recorded in `03-build/sprints/sprint-2.md`) |
| Did the answer really save Patient-2 and Patient-3 a trip, or would they have stayed home anyway? | Patient-2, Patient-3 | JP, done on 04.12: both said the answer saved them the trip. |
| While they waited, did Patient-1 and Patient-5 call the clinic or travel in? | Patient-1, Patient-5 | GP and LM, done on 04.12: both travelled to the clinic. Patient-1: "I had to go." Patient-5: "I went to the clinic, yes, after not getting an answer." |
| Why did Patient-6 and Patient-7 read the answer but not tap "This solved it"? | Patient-6, Patient-7 | JP, done on 05.12: the answer settled the question, but not the trip. Patient-6 still has to go to the clinic to book a visit, because he cannot book online. Patient-7 was told not to change her medicine, and still has to go for the doctor and the medicine. Both also said there is no "it did not solve it" button, so they did nothing. |
| When a trip is still needed after the answer, what is it for: booking, the prescription, or the visit itself? | Patient-6, Patient-7, Doctor-2 | JP, done on 05.12: Patient-6's extra trip is only to book the visit; the visit itself comes after. For Patient-7, Doctor-2 could not renew the prescription remotely; Patient-7 is waiting for the medicine to arrive, about two days later as Doctor-2 said, and then goes to buy it. |

## 6. Claims

**Direction (two claims our counts support):** Patients write to a doctor between visits when they have a link: 6 of 6 patients who got one sent a question. An answer saves the trip only when it settles the whole need: 2 of 4 answered patients stayed home, the other 2 read the answer and still have to go (to book a visit, to get the medicine), and 2 of 2 who were not answered travelled anyway.
**Not yet (one claim we are tempted to make, and who we must ask first):** "Online booking after the answer would save the trip." One patient asked for it, and in log 07 the same patient said booking took one call; Patient-6 confirmed his extra trip is only to book, but that is 1 patient; experiment 1 tests it on at least 4 bookings before we believe it.

## 7. What changes

**Comes off the plan:** reminders for Doctor-1 as the fix for slow answers. Doctor-2 answered both questions within 23 hours with no reminder, and the drop we can act on is reading to confirming.
**Goes on:** experiment 1, a teammate books the visit by phone for 7 days (`03-build/experiments/experiment-1.md`), and the "This didn't solve it" button, live since 06.12. Online booking itself is not built yet: it is built in Sprint 3 only if experiment 1 succeeds.

Add to `DECISIONS.md`:

`Wk8 · Field-week read: predicted 1 confirmation and 2 questions, real 2 and 6, but 2 of 6 questions waited over 24 hours; two drops of 2 each, sending to answering (actor: Doctor-1) and reading to confirming (actor: the patient, whose trip the answer did not remove); off: reminders for Doctor-1 as the fix; on: experiment 1, booking by hand for 7 days, and the "This didn't solve it" button; online booking built in Sprint 3 only if the experiment succeeds · evidence: 03-build/analytics/break-readout.md, 03-build/sprints/sprint-2.md · owner: JP`

## 8. Who is next

**Our field table as a funnel:** asked 6 · link delivered 6 · opened 6 · did the first step 6 · reached the north star 2

| Next person (code name, role) | Channel, and our evidence for it | Sent by | Sent in the lab? |
|---|---|---|---|
| Doctor-2, GP (log 06) | Phone call from her nephew; she already gave us a 30-minute interview (log 06). A second doctor tests whether the slow answers are Doctor-1's alone; Patient-6 and Patient-7 send their questions to her | GP | No, sent on 03.12 at 22:30 |
| Patient-6, long-term patient of one doctor for 4 to 5 years (log 07) | Message from LM, who interviewed him by phone (log 07); same doctor for years matches our user | LM | No, sent on 03.12 at 22:00 |
| Patient-7, 72, monthly blood-pressure prescription, one family doctor (log 01) | In person, set up on her own phone with BS there for the first use; the patients set up face to face (Patient-1) and through a relative (Patient-3) both sent a question | BS | No, sent on 03.12 at 23:00 |

Not next: Receptionist-1 (logs 08, 09), because the reception desk is on the cut list; Patient-4 (log 05), a one-off back problem, not an ongoing condition.

**The exact message we sent:** to the patients: "Last week two patients asked their doctor a question through a page we set up and did not need to travel in. Can I set it up on your phone tomorrow at 5 pm? It takes ten minutes." To Doctor-2: "Last week a GP at a polyclinic answered two patients' questions on a page we set up for him; neither patient had to come in. Can I show you tomorrow at 4 pm for ten minutes?"

**Target before Lab 9:** 3 new people holding a working link.

**So far:** all three agreed; on 04.12 GP set up Doctor-2 at 4 pm, and LM and BS met Patient-6 and Patient-7 about an hour late (commuting) and opened their links on their own phones. Patient-7 sent a question to Doctor-2 at 18:23 on 04.12; Patient-6 opened his link and started typing slowly, but did not tap Send the first time; after one message from LM that it had not arrived, he wrote it again and sent it at 18:30. Asked why, he said he thought he had tapped Send and closed his phone without checking. Nobody reminded Doctor-2; she answered both on 05.12, at 17:21 and 17:25, LM and BS told Patient-6 and Patient-7 it had come, and both read it within 6 minutes but did not confirm (section 5).
