# Trial design: new lesson plans in 40 schools

**Verdict:** worth running if you can get a baseline score for each pupil. Without one, 40 schools can only reliably detect a large effect.

I've assumed "results in class" means pupils' attainment in the subject the plans cover, in one year group over one school year. The figures marked * are planning assumptions to replace with your own data.

## The design

| Part | Choice |
|---|---|
| **Decision** | Whether to roll out the plans more widely |
| **Question** | Do the plans raise scores by at least 0.20 standard deviations (SD)*? Set this to the smallest gain that would justify their cost. |
| **Arms** | 20 schools get the plans plus their normal training; 20 carry on as usual and are offered the plans after the final test |
| **Unit assigned** | The whole school, so that teachers don't share plans across arms |
| **Pupils** | Everyone on the roll in the chosen year group before the draw, or about 50 per school picked at random |
| **Main measure** | One standardised test of the subject at year end |

The new-plan arm tests the plans and training as a package. If the training is substantial, the trial can't separate the two.

## Order of work

1. **Recruit:** get each school's agreement to accept either arm and to do the final test regardless.
2. **Fix the pupil list and collect baseline scores:** do this before anyone knows the allocation.
3. **Publish the plan:** register the main measure, analysis and decision rule.
4. **Draw:** sort schools into 10 groups of four by prior attainment, then by intake if needed. Someone independent randomly assigns two in each group to each arm, using a recorded seed.
5. **Teach:** log what both arms actually do, including lessons delivered, training attended and any use of the new plans by comparison schools.
6. **Test:** use the same test, window and conditions in every school. Invigilators should be external, and markers shouldn't know the arm.

The test must cover the normal curriculum and not be written by the authors of the plans. Otherwise it may just reward familiarity with their material. Check beforehand that pupils won't bunch at the top or bottom.

## Can 40 schools show the difference?

The sample is effectively 40 schools, not 2,000 pupils. These are the smallest effects detectable with 80% power at the two-sided 5% level, with 50 pupils tested per school and 15% of score variation lying between schools*:

| Situation | Detectable effect |
|---|---|
| No baseline score | about 0.37 SD |
| Baseline explains 50% of variation between schools and within them* | about 0.26 SD |
| Baseline explains 70% between schools and 50% within* | about 0.21 SD |
| As above, but four schools drop out | about 0.22 SD |

Testing 100 pupils per school instead of 50 only improves 0.21 to about 0.20. Better baseline data and keeping every school matter more.

## Analysis

- **Main comparison:** the difference in final scores between arms, adjusted for baseline score and the groups of four, with a 95% interval. Use a multilevel model with a small-sample correction.
- **Check:** rerun the comparison by reshuffling the allocation within the groups of four.
- **Who counts:** analyse every school in the arm it was assigned, even if it barely used the plans.
- **Missing pupils:** try to test leavers and absentees. Report losses by arm, and test how far they could change the answer.
- **Secondary results:** name a few in advance, such as the effect on low prior attainers. Treat them as clues, not grounds for the decision.

## Decision rule, fixed before the draw

| 95% interval | Action |
|---|---|
| Entirely below 0.20 | Don't roll out: any gain is too small to justify the cost |
| Entirely above 0, and reaches 0.20 or more | Roll out if the estimated gain justifies the cost |
| Includes both 0 and 0.20 | No clear answer: don't claim that the plans work, or that they don't |

## Main threats to trust

- **Schools dropping out after the draw,** especially from the comparison arm. The later offer of the plans helps, as does paying for testing time.
- **Weak delivery.** A null result then means "these plans, as schools really used them, didn't help", not "the plans can't work".
- **Volunteer schools.** The result applies to schools like those that signed up.

Before the draw, get ethics and data-protection approval, tell parents as local rules require, and have a trial statistician who didn't design the study review it.

## What I need from you

1. **What are the subject and year group, and is there an existing test?** This settles the main measure.
2. **Do you have earlier scores for these schools?** They would replace my assumptions and could move the detectable effect considerably.
3. **What is the smallest gain that would justify the cost?** If it's well below 0.20 SD, 40 schools are too few, and you should recruit more or not run the trial.
