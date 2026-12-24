**You need about 30,000 visitors in total (15,000 per page) if 10% of visitors sign up today and you want to detect a rise to 11%.** That 10% is a placeholder, as I don't have your sign-up rate or traffic. **Stop after 14 full days**, provided your traffic reaches the target in that time.

## Visitors needed (both pages combined)

| Sign-up rate today | To detect a 5% relative lift | 10% lift | 20% lift |
|---|---|---|---|
| 5% | 244,300 | 62,500 | 16,400 |
| 10% | 115,600 | **29,500** | 7,700 |
| 20% | 51,200 | 13,100 | 3,400 |

These are unique visitors who reach the sign-up page, not all site visitors. The figures assume a two-sided 5% significance level and an 80% chance of detecting a lift of that size if it's real.

Divide your total by 14 for the daily traffic you need. The 29,500 case takes about 2,100 visitors a day.

## When you may stop

- **Enough traffic for two weeks:** run all 14 days, even if you reach the target sooner, so each weekday counts twice. Then analyse once.
- **Not enough traffic:** before launch, either commit to more whole weeks or accept that you'll only detect a bigger lift. Don't extend because the result was nearly significant.
- **No stopping early for a win:** repeatedly checking and stopping at the first significant result produces far more false wins. If you need that option, we should plan a sequential test, which usually needs a somewhat larger maximum sample.
- **Stop early for harm or faults:** examples are a broken form, a surge in errors, or an accessibility failure. Set the limits before launch.

## Before launch

- **Assignment:** randomise by visitor, and keep each person on the same page when they return.
- **Main measure:** use completed sign-ups per assigned visitor, with a fixed window such as 24 hours. Wait for the last visitors' window to close before analysing.
- **Split check:** if the split differs from 50/50 by more than chance (p < 0.001), find the cause before trusting the result.
- **Start date:** avoid the holidays, when traffic may be unusual. Monday 11 January to Sunday 24 January would work.

## Deciding at the end

- **Ship** if the 95% confidence interval for the difference is wholly above zero, the lift is worth having, and sign-up quality (e.g. activation) hasn't dropped.
- **Keep the old page** if the interval is wholly below zero.
- **Call it inconclusive** if it includes zero. That doesn't prove the pages perform the same.

## What I need from you

1. What percentage of sign-up page visitors complete sign-up now?
2. How many unique visitors reach that page each day?
3. What is the smallest lift that would make switching worthwhile?

With those, I can give you one visitor target and an end date.
