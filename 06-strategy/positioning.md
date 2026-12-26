# Positioning

Started from `Lab-11/templates/positioning.md`.

## 1. What we are not (checkpoint 1)

| Refusal | What it costs us | Who asked for it, or where it was cut (log, `DECISIONS.md`, cut list) |
|---|---|---|
| Not a prescription service | The patients with the most regular visits: a monthly renewal is a half-day trip every month (log 01), and a renewal is the easiest thing to charge for. When a patient asks, the draft says it needs a visit | Log 01; `03-build/mvp-boundary.md`, cut list ("Prescription renewal requests"); `03-build/evals/prompt-v1.md` |
| Not a chat with the doctor | Patients who want to go back and forth, and the habit of messaging apps they already know. One question gets one answer; a new question starts again | Logs 02, 03, 10 ask for one answer; Viber already exists and the doctor still did not reply (10); `03-build/mvp-boundary.md`, cut list ("Chat, back-and-forth conversation") |
| Not a waiting-room queue | The pain we first set out to fix, 1.5 to 2 hours in the corridor (logs 01, 02, 03), and every walk-in patient. A clinic would pay for a queue screen; we do not build one | `DECISIONS.md`, Wk5 (Pattern 3 lost the pick to Pattern 2); `03-build/mvp-boundary.md`, cut list ("Delay banner, walk-in queue, waitlist") |

Test: JP read the three refusals aloud to the team on Saturday 26.12. All three were kept, each with the cost written beside it.

## 2. The sentence (checkpoint 2)

> For patients with an ongoing condition and one regular doctor at a public clinic, who cannot wait a month when a medicine or result changes but cannot get through by phone, MediBook is a private link to their own doctor that brings back an answer, and a booked visit when one is needed, without a trip just to ask. Unlike going to the clinic in person, the question reaches the doctor without 1.5 to 2 hours in the corridor. We are not a prescription service, a chat, or a waiting-room queue.

## 3. Where each part comes from

| Part | The words we used | The file it comes from |
|---|---|---|
| For | patients with an ongoing condition and one regular doctor at a public clinic | `00-foundation/icp.md` |
| Who | cannot wait a month when a medicine or result changes but cannot get through by phone | `01-discovery/problem-statement.md` (v2); logs 03 ("you can't wait a month with 3.4"), 05, 10 |
| Category | a private link to their own doctor | `03-build/mvp-boundary.md`, the journey |
| That | brings back an answer, and a booked visit when one is needed, without a trip just to ask | The north star (`DECISIONS.md`, Wk5); booking after "come in" (`DECISIONS.md`, Wk9; `03-build/sprints/sprint-3.md`) |
| Unlike | going to the clinic in person | `06-strategy/competitive-analysis.md`, first column |
| We are not | a prescription service, a chat, or a waiting-room queue | section 1 |

## 4. Who agreed

Read aloud to the team and sent to the team chat on Saturday 26.12 by JP. LM, GP and BS agreed: "that is what we are building". Nothing was changed.
