# Trial design: new lesson plans in 40 schools

**Randomise whole schools, 20 to the new plans and 20 to usual teaching. Compare all pupils by the group their school was assigned to, using one test chosen in advance.**

The main limitation is size: 40 schools can reliably detect only a fairly large effect, about 0.24 standard deviations (SD) on reasonable assumptions. A smaller benefit could easily be missed.

I've assumed one subject, one year group, one school year, and that "results" means pupil attainment.

## The question
Among pupils enrolled before allocation, what is the average effect on end-of-year attainment of a school being *offered* the new plans, compared with usual teaching?

This counts every pupil, even where teachers barely use the plans, because that is what a real rollout would look like.

## Order of work
1. **Recruit schools.** Each agrees to either outcome, to testing and to data sharing. Get ethics and data protection approval.
2. **Fix the pupil and class lists**, so that knowing the allocation can't affect who is counted.
3. **Collect baseline scores**, from a short test or existing records.
4. **Publish the protocol and analysis plan.**
5. **Randomise.** Form 10 blocks of 4 similar schools, using prior attainment and then disadvantage. Someone independent assigns 2 schools per block to each group, using a saved, reproducible script.
6. **Deliver.** The new-plan schools get the plans and normal training. The others continue as usual and get the plans after final testing, which encourages them to stay in.
7. **Test all listed pupils** in the same window in both groups.

## Measurement
- **Primary outcome:** one standardised test of the curriculum both groups teach. It shouldn't be written by the lesson plan authors or closely match their materials.
- **Blinding:** external invigilators where possible, and markers who don't know the group.
- **Secondary outcomes:** a few named in advance, such as pupil engagement, teacher workload and time taken from other subjects.
- **Delivery:** in both groups, record lessons taught, plans used, and teaching hours. Observe a sample of lessons.

## What 40 schools can detect
These are approximate smallest detectable effects, with 50 pupils tested per school, 80% power and a two-sided 5% test:

| Share of score variation between schools | No baseline scores | With baseline scores* |
|---|---:|---:|
| 10% | 0.31 SD | 0.20 SD |
| 15% | 0.37 SD | 0.24 SD |
| 20% | 0.42 SD | 0.27 SD |

*Assumes baseline explains 60% of between-school and 50% of within-school variation. Replace these with figures from your own data.*

- **Baseline scores matter most.** In the middle row, doubling to 100 pupils per school only improves 0.24 to about 0.23.
- **More schools help more than more pupils.** If an effect of 0.10 SD would matter to you, recruit many more schools or treat this as a pilot.

## Analysis
- **Main model:** final score on assigned group, baseline score and block, with uncertainty calculated at **school level**. Treating pupils as independent would create false confidence.
- **Check:** a randomisation test that re-draws the allocation within blocks.
- **Report:** the effect and its 95% interval, not just whether it is "significant". In the middle scenario, expect an interval of roughly ±0.17 SD.
- **Subgroups:** treat as exploratory, since 40 schools can't settle them.

## Main threats

| Threat | Protection |
|---|---|
| Schools drop out | Still test their pupils; report losses by group; test how far missing data could change the answer |
| Plans leak to comparison schools | Restrict access; ask about use; randomise closely linked schools together |
| New-plan schools get extra teaching time | Record hours; if they differ, the result is for the whole package |
| Plans are barely used | Keep the main analysis; report use alongside it |
| Favourable results are picked afterwards | Published plan; label any later analysis as exploratory |

## Reading the result
Before starting, agree the smallest benefit worth the cost and workload.

- **Interval entirely above it:** good case for rollout in similar schools.
- **Interval entirely below it:** don't roll out for attainment reasons.
- **Interval spans it:** inconclusive, which is **not** the same as "the plans don't work".

The result applies to schools like those that volunteered, and to the plans *with* the training and support supplied.

**Status: provisional.** The design is sound to develop, but not ready to run until the assumptions are checked, approvals are in place, and a trial statistician has reviewed it.

## What I need from you
1. What is the smallest improvement that would justify adopting the plans? This decides whether 40 schools is enough.
2. Which subject and age group, and are prior scores available?
3. Are the 40 schools already recruited, or could you add more?

With those answers, I can tailor the sample size figures and draft the full protocol and analysis plan.
