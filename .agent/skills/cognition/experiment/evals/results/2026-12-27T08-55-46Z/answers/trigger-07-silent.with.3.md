# Trial design: do the new lesson plans raise results?

**Verdict:** worth running only if a gain of about 0.25 standard deviations (SD) is plausible, or if ruling out a gain that large would be useful. Forty schools is small, and many classroom programmes produce smaller effects. I've assumed "results" means pupil attainment in one subject and year group over one school year.

## Design

| Field | Choice |
|---|---|
| **Decision** | Whether to roll out the plans, revise them or drop them |
| **Question** | Does *offering* a school the plans raise end-of-year scores, compared with usual teaching? |
| **Arms** | 20 schools get the plans and their normal training; 20 carry on as usual and get the plans after the final test |
| **Unit** | Whole schools, since teachers in one school share materials |
| **Pupils** | Everyone on the roll in the chosen year *before* allocation, about 50 per school |
| **Main measure** | One independent, standardised test that covers what both arms teach and isn't written by the plans' authors |
| **Secondary measures** | Teacher workload, pupil engagement and lesson observation |

## Order of work

1. **Recruit** all 40 schools. Heads agree to either outcome, to testing and to data sharing. Get ethics approval and the required consents.
2. **Fix the pupil list and give the baseline test**, or collect recent prior scores.
3. **Register the protocol publicly**, including the analysis plan.
4. **Randomise once.** Sort schools into 10 groups of four by prior attainment and disadvantage. An independent person then allocates two per group to each arm, using a recorded script and seed.
5. **Deliver and monitor.** Record lessons taught, training attended, costs, and what the comparison schools use, including any access to the new plans.
6. **Test every listed pupil**, including those in schools that stop using the plans. Invigilators and markers shouldn't know the school's arm.

## What 40 schools can detect

These are the smallest true effects detectable with 80% power at the two-sided 5% level, with 50 pupils per school:

| Share of score variation between schools | Variation explained by baseline | Detectable effect |
|---|---|---|
| 15% | None | about 0.37 SD |
| 15% | 50% | **about 0.26 SD** |
| 15% | 70% | about 0.20 SD |
| 20% | 50% | about 0.30 SD |

- **More pupils barely help:** testing 100 per school only improves 0.26 to about 0.26 (a gain of less than 0.01).
- **More schools do help:** detecting 0.15 SD would take roughly 75 to 125.
- **A strong baseline test is the best improvement available at 40.** Replace my assumptions with local data before finalising.

## Analysis

- **Main comparison:** end score by the arm each school was *assigned*, adjusted for baseline score and randomisation group. Use a multilevel model with a small-sample correction, because pupils within a school are not independent.
- **Report** the effect with its 95% confidence interval, not just a p-value.
- **Missing data:** report losses by arm for schools and pupils, and test how far the result depends on assumptions about them.
- **Subgroups:** name one or two in advance, such as disadvantaged pupils, and treat them as exploratory.
- **No early looks** at results by arm.

## Deciding from the result

Before randomising, set the smallest gain that would justify the cost.

| Confidence interval | Action |
|---|---|
| Wholly above that gain | Roll out |
| Above zero, but includes gains too small to matter | Works, but value uncertain: weigh cost and workload |
| Wholly below that gain | Don't roll out for attainment |
| Includes both zero and that gain | **Inconclusive**, not "no effect" |

## Main threats

- **Schools dropping out**, especially comparison schools. Offer them delayed access and test support, and keep testing any school that stops using the plans.
- **A test that favours the plans**, which would show alignment, not better learning.
- **Poor delivery.** The main result still answers "what happens if we offer this?", and the delivery records help explain why.
- **Limited reach.** Volunteer schools may differ from others, so describe who declined.

The **weakest part is the sample size**. Someone independent should review the design before allocation, ideally a trial statistician.

## What I need from you

1. Which subject, age group and test?
2. What is the smallest gain that would justify adoption?
3. Is 40 a fixed limit?

If 40 is fixed and you expect a gain nearer 0.1 SD, I'd run this as a study of feasibility and delivery, and not claim it can settle whether the plans work.
