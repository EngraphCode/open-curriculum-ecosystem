# Trial design: new lesson plans in 40 schools

I've assumed that "results in class" means pupils' attainment in one subject and year group, over one school year. Bracketed items are yours to fill in.

**The main limit:** 40 schools can reliably detect a moderate effect (about 0.24 standard deviations), but not a small one. If a smaller gain would still make you adopt the plans, recruit more schools or treat this as a pilot.

## Design

| Item | Choice |
|---|---|
| **Question** | Does offering schools the new plans raise attainment, compared with usual teaching? |
| **Unit of allocation** | Whole schools, 20 per arm. This stops teachers in the same school sharing plans across arms. |
| **Comparison group** | Usual teaching, with the plans promised after the final test. This helps keep schools in the study. |
| **Pupils** | All pupils in [year group], about 50 per school, listed **before** allocation |
| **Main outcome** | One test score at the end of the year |
| **Secondary outcomes** | Teacher workload, pupil engagement, and results for disadvantaged pupils. These are supporting evidence only. |

## Order of work
1. Recruit schools. Each agrees to accept either arm and to take the final test regardless.
2. List the classes and pupils, then collect prior attainment.
3. Publish the protocol and analysis plan in a trial registry.
4. Allocate the schools. Sort them by prior attainment into 10 blocks of four, then randomise two to each arm within each block. Someone independent should run this from a saved script and seed.
5. Tell the schools, train the teachers and deliver the lessons.
6. Test both arms in the same window, then analyse once.

## The test
- Use an established test of the curriculum both arms teach. **It must not be written by the lesson plan authors** or closely mirror their materials.
- Use outside invigilators, and markers who don't know each school's arm.
- Check that scores spread out, without many pupils at the top or bottom.
- Don't use teacher-assigned grades as the main outcome, because teachers know which arm they are in.

## What 40 schools can detect
This is the smallest effect detectable with 80% power at the 5% level, with 50 pupils per school:

| Scenario | Effect (SD) |
|---|---|
| No prior attainment data | 0.37 |
| **With prior attainment data** | **0.24** |
| Same, but 100 pupils per school | 0.23 |
| Same, but four schools lost | 0.26 |

These figures assume that 15% of score variation lies between schools, and that prior attainment explains 60% of the between-school and 40% of the within-school variation. Replace these with figures from your own data. **Prior scores and extra schools help far more than extra pupils.**

## Analysis
- **Main comparison:** the difference in final scores, adjusted for prior attainment and block. Use a multilevel model with pupils nested in schools and a small-sample correction. Treating pupils as independent would overstate certainty.
- **Who counts:** every listed pupil stays in the arm their school was allocated, even if the school barely used the plans.
- **Missing data:** follow up schools that stop using the plans, report losses by arm, and test whether the conclusion survives plausible assumptions about missing pupils.
- **Use of the plans:** log lessons taught, observe a sample in both arms, and record what comparison schools used. This helps explain a null result, but doesn't replace the main comparison.

## Decide now what each result means
Set the smallest worthwhile gain, [X], before allocation, taking cost and workload into account.

| 95% confidence interval | Action |
|---|---|
| Entirely above X | Adopt |
| Above zero, but includes X | Some benefit; adopt only if cheap and low-burden |
| Includes both zero and X | **Inconclusive**, not "no effect" |
| Entirely below X | Don't adopt on attainment grounds |

Expect a margin of roughly ±0.17 SD, so an inconclusive result is a real possibility.

## Before you start
- Get ethics approval, and settle consent and data protection.
- Have an independent trial statistician review the design.
- Limit the claim to schools like those that volunteered.

## What I need from you
1. **What is the smallest gain that would make you adopt the plans?** If it's well below 0.24 SD, 40 schools are too few.
2. **Which subject and year group is it, and are prior scores available?** This determines the test and the power.
3. **Have the schools already been told their arm?** If so, pupil lists and baseline data could already be affected, and the design would need to change.
