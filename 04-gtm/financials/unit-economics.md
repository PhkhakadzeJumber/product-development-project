# Unit economics

Labels used in this file: **observed** (it happened and you counted it), **decided** (you chose it), **guessed** (nobody has seen it yet).

Who pays is a decision: **the patient**, 10 GEL a month. The patient is the one the product saves a trip (half a day, the fare, a relative's day off: logs 01, 02), and the 8 patients who used it are the only people we can ask. The doctor or the clinic paying instead was not chosen: we know two doctors and one receptionist, and none of them has asked for it.

## 1. What we believed (pause 1, pasted unchanged)

| | Our gut number |
|---|---|
| Cost to get one person using it | 0 GEL: we just send them a link |
| What they would pay per month | 10 GEL |
| How many months they would stay | 12: our patients have an ongoing condition and see the same doctor for years (logs 01, 02, 07, 10) |
| The one we were least sure of | Whether patients would pay at all. Nobody has ever been asked for money, and today the clinic visit itself is free; it only costs them time. |

## 2. What one active user cost us

| | Amount |
|---|---|
| Hours spent getting people to use it: Doctor-1 phone call and link (LM, 0.5 h); Patient-2 and Patient-3 by WhatsApp and through a relative (JP, 0.5 h); Patient-1 in person, opening the link with him (GP, 1 h); Patient-5 by message (LM, 0.25 h); Doctor-2 phone call and setup (GP, 1.5 h); Patient-6 message, meeting and resend (LM, 2 h); Patient-7 message and setup in person (BS, 2 h); Patient-8 and Patient-9 by message (LM and GP, 0.5 h); "your answer has come" messages to Patients 6 to 9 (LM, BS and JP, 0.5 h). Interviews and usability sessions are left out: they were research, not getting users. Durations are our estimates of logged contacts (`03-build/sprints/sprint-2.md`, `03-build/analytics/break-readout.md`, `03-build/experiments/experiment-1.md`) | 8.5 hours x 10 GEL = 85 GEL |
| Cash spent: none. Vercel, Neon and PostHog are on free plans; no travel was paid for | 0 GEL |
| **Total** | 85 GEL |
| People reached (given a working link): patients with a private link in the `patients` table, demo patient removed. The two doctors are counted in the hours, not here, because the patient is the one who pays | 8 patients |
| Active users (sent at least one question; event `patient_sends_question`, checked against the `questions` table) | 8 patients |
| **Cost per active user** | 85 divided by 8 = 10.6 GEL |

Counting only cash, the number is 0 GEL, our gut number. Counting our hours it is 10.6 GEL, and 35 GEL once only 3 in 10 pay (section 4).

## 3. Our inputs, labelled

| Input | Value | Label | If observed: how many, and when. If guessed: why this number |
|---|---|---|---|
| Reach: new people per month | 8 patients | decided | What 8.5 hours of setup reached once, 27.11 to 09.12. We have not shown we can repeat it: nobody new has arrived since 09.12. |
| Cost to reach one person, GEL | 10.6 | observed | 85 GEL (8.5 h x 10 GEL, no cash) for 8 patients, 27.11 to 09.12 |
| Activate: share who become active | 100 percent | observed | 8 of 8 patients with a link sent a question, 27.11 to 09.12. Small, and the people were picked by us. |
| Pay: share of active users who pay | 30 percent | observed | 3 of 5 patients asked gave a date in January to pay 10 GEL (pricing test, 20.12). Kept at 30 percent, not 60: a dated promise is not a payment, 2 of the 3 hedged, and the 5 were among our most engaged patients. Who actually pays is counted in January. |
| Price per month, GEL | 10 | decided | About one round-trip fare. No patient has paid it. |
| Cost to serve one customer per month, GEL: hosting and database 0 on free plans, model calls for the draft reply under 0.1, about ten minutes of our time per patient a month (telling them an answer came, booking a visit by phone) at 10 GEL an hour | 2 | guessed | Estimated from the bookings in experiment 1, not measured over a month. It leaves out the twice-daily checks of each doctor's link (about 5 hours a month per doctor), which we assume a notification replaces; that is not built. |
| Leave: share of paying customers who leave each month | 10 percent | guessed | A patient's condition can settle, or they change doctor. 1 in 10 a month is our guess; nobody has paid for even one month. |

Guesses counted: 2 of 7 (Pay moved from guessed to observed on 20.12). Two more (reach and price) are decisions nobody has tested.

## 4. One customer

| Result | How | Value | Label |
|---|---|---|---|
| Margin per month | 10 minus 2 | 8 GEL | guessed (the 2) |
| Months a customer stays | 1 divided by 0.10 | 10 | guessed |
| Lifetime value (LTV) | 8 x 10 | 80 GEL | guessed |
| Cost per paying customer (CAC) | 10.6 divided by (1.0 x 0.3) | 35.3 GEL | observed (the 0.3, from 3 of 5 dated promises) |
| LTV to CAC | 80 divided by 35.3 | 2.3 to 1 | guessed |
| Payback, in months | 35.3 divided by 8 | 4.4 | guessed |

What changed from section 1, in one sentence: we believed a patient cost nothing to get, and a paying patient costs about 35 GEL of our hours, while they stay 10 months in the model, not the 12 we felt.

## 5. The kill assumption

| The guess | Worst value we could plausibly see | LTV to CAC then |
|---|---|---|
| Pay: share of active patients who pay | 10 percent, 1 in 10 | 0.75 to 1 |
| Leave | 25 percent a month: a patient pays while a problem is fresh, then stops after about four months | 0.91 to 1 |
| Cost to serve | 6 GEL: no notification, so our twice-daily checks of the doctor's link stay, shared across about 8 patients per doctor | 1.13 to 1 |

**The business fails if:** fewer than 3 of the 5 patients we ask give us a date in January when they will pay the first 10 GEL (the Pay row at 10 percent, not 30).
**We will know by:** the pricing test in `04-gtm/pricing-test.md`, asked by Wednesday 23.12, answers counted within 7 days of each ask.
**Who finds out:** JP
**Result, 20.12:** 3 of 5 gave a date in January (Patient-1, Patient-8, Patient-9), so the business does not fail on this test. A narrow pass: two of the three hedged. `04-gtm/pricing-test.md`, section 7.
**Our counter-move, if we have one:** charge for the step that saved the trip, not for the month: 5 GEL each time a visit is booked for the patient (experiment 1: 4 of 4 booked patients spared the call or trip just to book). It needs no new code; the visit is booked through B2 as today and paid by transfer. The assumption it leaves us with: a patient who needs a visit pays 5 GEL to have it booked, at least once every two months.

## 6. The investor's three questions

| The cell they will push on | Our answer: "It is a guess. We find out by ___, by ___." |
|---|---|
| Pay, 30 percent ("Where does that conversion number come from?") | We asked. 3 of the 5 patients who used it gave a date in January to pay 10 GEL (20.12). We kept 30 percent, not 60, because a promise is not a payment and two of the three hedged. We find out who actually pays by counting the payments in January. |
| Leave, 10 percent ("What happens when they stop needing it?") | It is a guess: they leave, because a patient pays while a problem is fresh. That is why our counter-move is 5 GEL each time a visit is booked, not a month, so they pay only when they need it. We find out the real rate by counting who pays a second month, in February. |
| Reach, 8 a month ("How do you get the next hundred?") | The first 8 cost 8.5 hours of our time, about 10.6 GEL each, and nobody new has arrived on their own since 09.12. The one channel that worked is the doctor: each doctor brings their own patients. We find out whether a doctor brings patients without us by Lab 12. |

Default alive or default dead, on today's costs and today's revenue: dead. Alive in cash only because our costs are free plans and our own time; revenue is zero. In the model the running total turns upward in month 6 and only reaches about 46 GEL above zero in month 12, and only if 3 in 10 pay and a notification replaces our checks of the doctors' links.
The question we could not answer in the lab: "How do you get the next hundred patients?" Our first 8 came only through our own setup, and nobody new has arrived since 09.12. GP asks Doctor-2 whether she would give the link to her other patients herself, and we count who arrives without us by Lab 12.

## 7. One salary

One modest salary for a year: 18,000 GEL (1,500 a month). What one customer brings in a year, after the cost of serving them: 8 x 12 = 96 GEL. Customers needed to pay one person: 188. Customers like this that exist and that we can reach: not counted yet. Our two doctors' patients with an ongoing condition are the ones we can reach; a polyclinic GP sees 22 to 31 patients a day (log 04), but nobody has counted how many of them come back for an ongoing condition. GP asks Doctor-2 how many such patients she has. Two doctors are not enough for 188 paying patients: one salary needs many doctors' patients, so how a new doctor's patients arrive without our setup is the question after Pay.
