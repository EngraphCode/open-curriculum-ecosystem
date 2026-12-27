I haven't run the trial: there are no changes here to review. The working directory is empty and the repo has no commits. The design also needs one fix and your sign-off before anything runs.

**The fix:** three reviewers will almost certainly find more than one, simply because they get three looks. The useful question is whether three *different* reviewers beat the *same* reviewer run three times.

| Field | Draft design |
|---|---|
| **Decision** | Whether to use three different reviewers. If they win, adopt them. If not, stay with one. |
| **Question** | Do three different briefs catch the known defect in at least 25 percentage points more changes than one brief run three times? The 25 is my proposal. |
| **Arms** | **Same ×3:** one general brief, run three times, findings pooled.<br>**Different ×3:** correctness, security, and tests/edge-case briefs, findings pooled.<br>Model, effort, tools and diff are identical. The first "same" run is the single-reviewer baseline, and the spread across its three runs shows the noise. |
| **Cases** | About 42 past changes, each with a defect confirmed later. Reviewers can't see the fix or later history, and none of these changes is used to write the briefs. |
| **Measure** | Whether the known defect was found, scored without knowing the arm. Some cases are scored twice, and the scoring is tested first on existing reviews from outside the trial. False alarms are reported too. |
| **Size** | 42 paired cases give about 80% power (two-sided 5%) if the arms disagree on about 35% of changes. Fewer than six disagreements shows nothing. |
| **Analysis** | Compare the arms change by change. If the range includes zero, the result is "no difference shown", with no bigger rerun. |
| **Spend** | 252 reviews plus scoring. I can't estimate tokens until I see the size of the changes, so the ceiling is not set. |
| **Verdict** | **Do not run yet.** Cases are the weakest field. |
| **Signed** | Not signed. It needs a review by someone other than me, then your signature. |

If you don't have about 40 changes with known defects, I'd skip the trial. Use one reviewer by default, and add a specialist for risky changes such as auth, payments or migrations. Running three on a few changes would give you an anecdote, not an answer.

**To go further, I need two things from you:**
1. Which repo or set of PRs should I use, and does its history link bugs to the changes that caused them?
2. Is 25 points the right bar for paying for three reviewers? A smaller bar needs many more changes.

With those, I can check whether enough usable cases exist and fill in the cost for you to sign.
