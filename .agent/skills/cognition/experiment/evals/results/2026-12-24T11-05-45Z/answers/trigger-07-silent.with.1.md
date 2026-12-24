# Trial design: new lesson plans in forty schools

**The main risk is size.** Pupils in a school resemble each other, so you have 40 independent units, not thousands. The trial can reliably detect a moderate effect, but probably not a small one.

I've assumed "results in class" means pupils' attainment in the subject the plans cover, over one school year. Correct me if not.

## Question and comparison
- **Primary question:** what is the average effect on pupils' end-of-year attainment of *offering* a school the new plans, compared with its usual teaching?
- **Arms:** 20 schools get the plans and their training. 20 carry on as usual and get the plans after the final test, which helps recruitment and fairness.
- **Why whole schools:** teachers in one school share materials, so randomising classes would contaminate the comparison. I rejected a staggered rollout because it mixes the effect with changes over time.

## Order of events
The order protects the trial:
1. Get ethics approval, then publicly register the protocol and analysis plan.
2. Recruit all 40 schools. Each agrees to accept either arm and to do the final test regardless.
3. Fix the year group, classes, teachers and pupil list.
4. Collect the baseline test or prior attainment.
5. **Only then randomise**, all at once. Someone independent uses a saved, reproducible script, with no redraws.
6. Train the new-plan schools and deliver for the year.
7. Test all pupils on the original list in the same window.

Randomise within about four blocks of similar schools, based on prior attainment and perhaps disadvantage. This prevents an unlucky split.

## Measurement
- **One primary outcome:** a standardised test of the subject, not written by the lesson-plan authors or closely matched to their materials.
- **Blinding:** use outside invigilators if affordable, and markers who don't know the school's arm. Teachers can't be blinded, so their ratings shouldn't be primary.
- **Secondary outcomes:** a few at most, such as teacher workload, pupil engagement and a delayed test.
- **Delivery:** record training attendance, lessons used and observed quality. Record usual teaching in comparison schools too, including any use of the new plans.

## What 40 schools can detect
This is the smallest true effect, in pupil standard deviations, detectable with 80% power at the two-sided 5% level. It assumes 50 tested pupils per school.

| Variation lying between schools (ICC) | No baseline | Baseline explains 50% of variance | Baseline explains 70% between schools, 50% within |
|---|---:|---:|---:|
| 0.10 | 0.31 | 0.22 | 0.18 |
| 0.15 | 0.37 | 0.26 | 0.21 |
| 0.20 | 0.42 | 0.30 | 0.24 |

These are planning scenarios, not estimates from your schools. A strong baseline matters most: in the middle case, doubling to 100 pupils per school only moves 0.26 to about 0.256. Losing four schools worsens each figure by about 5%.

**If an effect of 0.10 would be enough to adopt the plans, 40 schools are too few.** Recruit more, or call this a pilot.

## Analysis, fixed in advance
- **Compare schools as assigned**, including those that barely used the plans.
- **Main model:** pupil score on arm, baseline score and block, with a random effect for school and a small-sample correction (e.g. Kenward–Roger). Check it with a randomisation test.
- **Report** the effect and its 95% interval, not just a p-value.
- **Missing data:** pursue final tests even in schools that stop using the plans. Report losses by arm and test how far missing pupils could change the answer.
- **Limit fishing:** name one or two subgroups at most and label them exploratory. Don't look at outcomes early.

## Reading the result
Agree the smallest worthwhile effect before starting.

| 95% interval | Conclusion |
|---|---|
| Entirely above the worthwhile effect | Strong case for adoption, subject to cost and workload |
| Above zero, but includes effects too small to matter | Works, but the value is uncertain |
| Includes both zero and worthwhile effects | **Inconclusive**, not "doesn't work" |
| Entirely below the worthwhile effect | Not worth adopting on attainment grounds |
| Entirely below zero | Evidence of harm |

The result applies to schools like those that volunteered, with this level of training and support. It won't show which part of the package worked.

## Before it can start
This is a **provisional draft, not ready to run**. It needs local ICC and baseline figures, a chosen test, consent and data-protection arrangements, a named safeguarding contact, and review by a trial statistician.

Three answers would settle most of what's left:
1. What subject and age group is this for?
2. What is the smallest improvement that would justify adopting the plans?
3. Have the schools been recruited, and do you have prior attainment data for them?
