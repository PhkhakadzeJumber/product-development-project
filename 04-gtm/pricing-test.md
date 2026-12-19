# Pricing test

Sections 1 to 6 are committed before anyone is asked. After the first ask they do not change.

## 1. Hypothesis

At least 3 of the 5 patients below, who all used MediBook with their doctor, will give a specific date in January when they will pay the first month of 10 GEL, within 7 days of being asked.

## 2. The ask

The exact words, with the number in them (said in Georgian, by message or phone, by the teammate who set up that patient's link):

> "From 1 January MediBook will cost 10 lari a month: asking your doctor on your link, and having a visit booked for you when the answer says to come in. Nothing is paid before then. Can you tell me the date in January you will pay the first month?"

Which kind of commitment this is: dated commitment. No money is taken now. If MediBook is not running in January, the person who asked tells the patient that day, and nobody pays.

## 3. Who

Five people, by code name. Each one used the product.

| Code name | Where we know them from (log number or field week) | Who asks, and how |
|---|---|---|
| Patient-2 | Log 02, test session 1; field week: sent a question, read the answer, confirmed "This solved it" | JP, WhatsApp |
| Patient-1 | Log 03, test session 2; field week: sent a question to Doctor-1 | GP, phone |
| Patient-6 | Log 07; field week and experiment 1: question to Doctor-2, visit booked for him | LM, message |
| Patient-8 | Experiment 1: question to Doctor-2, "I still need to book a visit", visit booked for him | LM, message |
| Patient-9 | Experiment 1: question to Doctor-2, "I still need to book a visit", visit booked for her | GP, message |

Not asked: Patient-7, because a teammate's relative was there when her link was set up, and a family answer would not count; Patient-3 and Patient-5, kept for the second round if the result is in between.

## 4. What we count

A specific date in January given by the patient. "Yes, probably", "interesting", "maybe later", "send me the details" and "I'll think about it" count as no. A date given only after we push twice also counts as no.

## 5. Success and failure

Success: 3 or more of 5. Failure: 0 or 1. Anything between (2 of 5): we ask Patient-3 and Patient-5 with the same words, and judge on 4 or more of 7.

## 6. Decision rule

If it succeeds: the price stays 10 GEL a month in the model, and the Pay row in `04-gtm/financials/unit-economics.md` and the model changes from guessed to observed, with "n of 5, December" beside it.
If it fails: we do not lower the price. The person who asked calls each patient who said no and asks one question: "What would you have paid for, and how?" The next test is chosen from those answers; our first candidate is 5 GEL each time a visit is booked for them, the step that saved 4 of 4 booked patients the trip.

## 7. What happened (filled in after each ask)

| Code name | Asked on (day of the week is enough) | What they did | Their words |
|---|---|---|---|
| Patient-2 | not yet asked | | |
| Patient-1 | not yet asked | | |
| Patient-6 | not yet asked | | |
| Patient-8 | not yet asked | | |
| Patient-9 | not yet asked | | |

Result against section 5: open, 0 of 5 asked. The `DECISIONS.md` line is added when the result is in.
