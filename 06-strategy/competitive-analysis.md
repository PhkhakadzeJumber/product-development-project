# Competitive analysis

Started from `Lab-11/templates/competitive-analysis.md`. Our competitor is whatever our patients do today when something changes between visits. The rows are their jobs, not our features.

## 1. What they use today

From `01-discovery/competitive-landscape-seed.md`. Three of the five are not software.

| What they use | Kind: direct, indirect, workaround, or nothing | Who told us (log numbers) |
|---|---|---|
| Going to the clinic in person: the regular visit, or coming without an appointment | workaround | 01, 02, 03, 05, 07, 10 |
| Calling the clinic, or asking reception to pass a message | workaround | 02, 03, 04, 05, 07, 09, 10 |
| Messaging the doctor's personal mobile on Viber | indirect | 10 |
| Waiting until the next appointment | nothing | 03, 07, 10 |
| A telehealth or clinic booking app | direct | nobody mentioned; log 03's daughter searched online and found "nothing useful" |

## 2. The table

Rows are jobs, in our patients' words, each with a log number. MediBook's cells say what we saw with real patients, not what we plan.

| Job (log numbers) | Going in person | Calling the clinic | Viber to the doctor | MediBook |
|---|---|---|---|---|
| Get the doctor's answer when a medicine or result changes: "you can't wait a month with 3.4" (02, 03, 10) | Yes, after 1.5 to 2 hours in the corridor for a 3 to 5 minute answer (02, 03) | Rarely: 2 to 6 calls over up to three days, "nobody picked up" (03) | Read, not answered: "the two checkmarks… but the reply never came" (10) | Yes, if the doctor opens the link: Doctor-2 answered 4 of 4 in about 12 hours; Doctor-1 answered 2 of 4; the other two were never answered, and when Patient-5 asked again on 22.12, Doctor-1 answered in 8 minutes after our message (`03-build/sprints/sprint-3.md`) |
| Book a visit without days of calling (05) | Yes, by closing the garage for an hour to book at the registry (05) | No: "I called three days, nobody picks up" (05) | No | Yes, when the answer says to come in: 4 of 4 booked patients spared the call or trip just to book (`03-build/experiments/experiment-1.md`); one real booking by Doctor-1, 5 minutes after the request (22.12) |
| Be seen soon after arriving, not "an hour and a half for five minutes" (01, 02) | No: about 2 hours, even with an appointment (01) | No | No | **No. We book the time; the corridor is the clinic's. Lost** |
| Know the doctor got the question: "the difficult part was just not knowing" (07, 10) | Yes, face to face | No: transfers the doctor "doesn't pick up" (09) | No: seen, then forgotten by the end of the shift (10) | **Not yet: the patient sees "waiting", but nothing tells the doctor. Patient-5's question waited three weeks until we messaged Doctor-1 (`03-build/sprints/sprint-3.md`, R1). Lost** |
| Renew the usual prescription every month (01) | Yes, every month, a half-day trip (01) | No | No | **No: the draft says a renewal needs a visit (`03-build/evals/prompt-v1.md`). Lost** |

Rows we lose: 3 of 5. Going in person wins 4 of 5, which is why it is the first column.

## 3. What each lost row means

| Row we lose | Next piece of work, or a refusal? | Why, and where it is written (`DECISIONS.md` or `positioning.md`) |
|---|---|---|
| Know the doctor got the question | Next piece of work | Telling the doctor when a question arrives is the first Sprint 4 candidate: every real answer so far came after our message or on Doctor-2's own habit (`DECISIONS.md`, Wk12) |
| Be seen soon after arriving | Refusal for now: stays on the cut list until a clinic wants to work with us on its queue, or doctors ask for it | The corridor wait was our first pick (Pattern 3) and lost to reaching the doctor between visits, which we could test ourselves (`DECISIONS.md`, Wk5). The queue is the clinic's, not ours; the delay banner and walk-in queue stay on the cut list (`03-build/mvp-boundary.md`). In `positioning.md`: not a waiting-room queue |
| Renew the usual prescription | Refusal for now: stays on the cut list until a doctor tells us what a remote renewal needs, and more patients ask for it | One case only (log 01), and we do not know what a doctor may renew without seeing the patient, so prompt-v1 tells the patient a renewal needs a visit (`03-build/mvp-boundary.md`, cut list). In `positioning.md`: not a prescription service |

## 4. The one to beat

Going to the clinic in person. It always works in the end, the patient knows the way, and the doctor is in front of them. In the field week, 2 of 4 answered patients still travelled, and the two left waiting went in: Patient-1, "I had to go." (`03-build/analytics/break-readout.md`). A patient switches only if MediBook gets the answer back within a day and books the visit when one is needed, so they never travel just to ask or just to book.
