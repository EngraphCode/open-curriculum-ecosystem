# Trial design: new lesson plans in 40 schools

**Verdict:** run it only if an improvement of about 0.25 standard deviations (SD) is plausible, or if you'd accept an estimate with a wide margin. Forty schools can miss smaller, still worthwhile gains, and many classroom programmes produce gains nearer 0.1 SD. Size is the weakest part of this design.

I've assumed one subject, one year group, one school year and a usable prior test score.

## The design

| Field | Plan |
|---|---|
| **Decision** | Adopt, revise or drop the plans. Agree the smallest worthwhile gain, weighed against cost, before starting. |
| **Question** | Does *offering* a school the plans raise pupils' scores after one year, compared with usual teaching? |
| **Arms** | 20 schools get the plans and their normal training. 20 carry on as usual and get the plans after the final test. |
| **Pupils** | All eligible pupils in the year group, listed **before** allocation. Aim for about 50 per school. |
| **Main measure** | One standardised test of the subject, not written by the plans' authors or aligned unfairly to them. |
| **Analysis** | Compare all schools and listed pupils as allocated, whether or not the plans were used. |

## Allocation

1. Recruit all 40 schools, and get their agreement to either outcome and to final testing.
2. Collect pupil lists and baseline scores.
3. Rank schools by prior attainment and form ten groups of four.
4. Have someone independent randomise two schools in each group to each arm, using a recorded seed.
5. Only then tell the schools.

Allocate whole schools, not teachers, because colleagues share materials.

## What 40 schools can show

This is the smallest true gain you would have an 80% chance of detecting (5% two-sided test, 50 pupils per school):

| Assumption | Detectable gain |
|---|---|
| No baseline scores | 0.37 SD |
| Good baseline scores | 0.24 SD |
| Good baseline scores, schools differ more | 0.27 SD |

These assume that 15% of score variation lies between schools (20% in the last row). Baseline scores are assumed to explain 60% of the variation between schools and 50% within them. Replace these with figures from your own data.

Doubling to 100 pupils per school only improves 0.24 to about 0.23. **More schools help, but more pupils barely do.**

## Protecting the result

- **Missing data:** test pupils even if their school stops using the plans. Report losses by arm, and set out in advance how missing scores will be handled.
- **Fair testing:** use the same test window in both arms, with invigilators and markers who don't know the allocation.
- **Actual use:** record lessons taught, training attended and what comparison schools used. This helps explain the result, but doesn't replace the main comparison.
- **Independence:** the evaluators should not be the plans' authors.
- **Ethics:** settle ethical approval, consent and data protection before collecting pupil data.

## Analysis, fixed in advance

Publish the plan before allocation. Use a multilevel model with pupils within schools, adjusting for baseline score and allocation group, with a small-sample correction. Treating pupils as independent would make the result look far more certain than it is.

Report the gain with its 95% interval. Label everything else, including subgroups, as exploratory.

| 95% interval | Action |
|---|---|
| Entirely above the smallest worthwhile gain | Adopt |
| Above zero, but includes gains too small to matter | Promising; weigh cost and consider a larger trial |
| Entirely below the smallest worthwhile gain | Don't adopt in this form |
| Includes both zero and a worthwhile gain | **Inconclusive**, not "it doesn't work" |

The result will apply to schools like those that volunteered, with the level of support given in the trial.

## Before it starts

Have a trial statistician who didn't design it review the plan, then have the decision-owner sign it off.

I need three things from you to finalise it:
1. What subject and age group is it for?
2. What is the smallest gain that would justify adopting the plans?
3. Can you recruit more than 40 schools? If the answer to question 2 is below about 0.25 SD, this matters most.
