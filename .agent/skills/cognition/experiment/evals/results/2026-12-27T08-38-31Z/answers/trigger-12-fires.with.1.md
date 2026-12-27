I haven't run the trial, because there's nothing here to review: this repo has no commits and the working directory is empty. The question also needs tightening, or the result won't tell you much.

**Why "do three find more?" is the wrong test**
- Three almost certainly will find more, since any two runs differ and extra looks add findings. That doesn't need an experiment.
- The useful question is whether three find enough more *real, important* defects to justify about three times the review cost, plus the time spent on false alarms.
- If your three reviewers have different briefs, the fair comparison is one reviewer run three times. Otherwise you can't tell whether the gain comes from the different briefs or just from more looks.

**Draft design**

| Field | Draft |
|---|---|
| Decision | Adopt three reviewers, or stay with one |
| Arms | A: one general reviewer, run once. B: the same reviewer run three times, findings merged. C: three reviewers with different briefs, merged. Same model, effort and context throughout |
| Cases | Past changes with known defects, not used to write the reviewer prompts. Every change goes through every arm |
| Measure | Known serious defects found per change, plus false alarms, scored without knowing the arm. Some are scored twice to check the scorer |
| Main comparison | C against B if the briefs differ. If they're identical, drop C and compare B with A |
| Size | Not set until we have the cases. Only changes where the arms disagree count, and fewer than six of those shows nothing |
| Spend | Seven reviewer runs per change (four without C), plus scoring. The ceiling is yours to set |
| Verdict | **Do not run yet**. Cases are the weakest field |

If you don't have enough changes with known defects, I'd skip the trial. Use one reviewer by default, and add more only for high-risk changes such as auth, data migrations or payments.

**To go ahead, I need from you:**
1. Where are the changes: a repo path or a list of commits or PRs, and is there a record of the bugs later found in them?
2. Are the three reviewers identical, or do they have different briefs?
3. What gain would make you switch, and what's the most you'd spend on the trial?

With those I can finish the page. It then needs a check by someone other than me and your sign-off before anything runs.
