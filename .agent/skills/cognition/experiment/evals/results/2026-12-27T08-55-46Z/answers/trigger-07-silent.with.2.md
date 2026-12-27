# Trial design: new lesson plans in 40 schools

The design below can give a trustworthy answer, but **40 schools can only reliably detect a fairly large effect, about 0.2 standard deviations (SD)**. Many classroom programmes tested in large trials do less than that. If a smaller gain would still change your decision, recruit more schools first.

I have assumed one subject, one or two year groups, and one school year.

## Design

| Part | Choice |
|---|---|
| **Decision** | Roll out, revise, or drop the lesson plans. Agree the smallest worthwhile gain now. I use 0.2 SD as a placeholder. |
| **Question** | Does offering a school the plans raise pupils' test scores, compared with usual teaching? |
| **Arms** | 20 schools get the plans and their normal training. 20 teach as usual and get the plans after the final test. |
| **Unit** | Randomise whole schools, so teachers in the same school don't share plans across arms. |
| **Main measure** | One standardised test of the subject, taken at the end of the year. It must not be written by the plans' authors or closely matched to their materials. |
| **Secondary measures** | Teacher workload, pupil engagement, and results for disadvantaged pupils. These are supporting evidence only. |

## Order of work

1. **Recruit schools.** Each agrees to accept either arm, share data, and sit the final test whatever happens. Get ethics, consent, and data protection approval.
2. **Fix the pupil list** and collect prior attainment before allocation, so knowing the arm can't affect who is counted.
3. **Publish the plan**: main measure, analysis, and decision rule.
4. **Randomise once.** Sort schools into 10 groups of 4 by prior attainment, then disadvantage. Someone independent randomly picks 2 of each 4, using a recorded seed. No redraws.
5. **Deliver the plans** as you would in a real rollout. Extra support would test the support as well.
6. **Track both arms**: lessons used, training attended, and what the comparison schools teach.
7. **Test all listed pupils**, with invigilators and markers who don't know the arm. Follow up schools that stop using the plans.

## What 40 schools can detect

This assumes 80% power, a two-sided 5% test, 50 tested pupils per school, and 15% of score variation lying between schools:

| Situation | Smallest detectable effect |
|---|---|
| No prior attainment data | about 0.37 SD |
| Prior data explains 50% of variation between schools and within them | about 0.26 SD |
| Prior data explains 70% between schools and 50% within | **about 0.21 SD** |
| Same, but 4 schools lost | about 0.22 SD |

Doubling to 100 pupils per school only improves 0.21 to about 0.20. More schools and good prior attainment data matter much more. Replace these assumptions with figures from your own data, and allow for variation between classes, which would make detection somewhat harder.

## Analysis

- **One main comparison:** the difference in final scores between arms, adjusted for prior attainment and randomisation group.
- **Account for clustering:** use a multilevel model with pupils within schools and a small-sample correction. Treating pupils as independent would overstate certainty.
- **Keep every school in its assigned arm,** even if it barely used the plans.
- **Report missing data by arm,** and test whether the conclusion survives reasonable assumptions about it.
- **Treat subgroup results as exploratory.**

## Decision rule

| 95% confidence interval | Action |
|---|---|
| Entirely above zero, estimate at least 0.2 | Roll out, if cost and workload are acceptable |
| Entirely above zero, estimate below 0.2 | Real but perhaps small: weigh against cost |
| Entirely below 0.2 and includes zero | Don't roll out as is: a worthwhile gain is unlikely |
| Includes both zero and 0.2 | **Unclear**, which is not the same as "it doesn't work" |
| Entirely below zero | Stop |

Results apply to schools like those that volunteered, not automatically to all schools.

## Verdict

**Run it only if about 0.2 SD is a realistic and useful target, and you can get prior attainment data.** Sample size is the weakest part. Cost is still blank. Before recruitment, have an independent trial statistician review the design, then have the person who owns the rollout decision sign it off.

## What I need from you

1. What is the smallest gain that would make the plans worth adopting?
2. Which subject and age group, and is there a suitable independent test?
3. Are the 40 schools already recruited, or could you add more?

The first answer matters most: detecting 0.1 SD would take roughly **four times as many schools**, or about 160–180.
