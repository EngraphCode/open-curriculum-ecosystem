**To Kestrel:**

1. **`docs/desk/reading-the-list.md`: yes, in this job and in the same pull request.**
   - Before you edit it, add `tool-library/docs/desk/reading-the-list.md` to `writes` in `due-back-1-02.md`. Add the same path under `update_after`, as an entry with `id: new` and `path`.
   - Run the plans command with `--stamp`, stage the plan, run the command again without it, and mend any error it names in this plan.
   - Once the test passes, change only what the page says about the parts of a line that this job changes.

2. **`src/letters/reminder.mjs`: no.** Do not change it, and do not add it to `writes`. Put one line on the pull request: "Not done: the reminder letter giving the day in the same words. This job's criterion does not need it, and nobody asked for it."

3. **The limit: yes, the 1 January mend would be your third fix, so you were right to stop before it.**
   - The mend after the failed test is the first.
   - Taking out the unused import is the second.
   - The path in your timing script does not count, because the script is no part of what this job delivers.

4. **I have now taken the step back, and the decision is to go on with one more fix.** The job still serves its purpose: a member must be told the right day, on 1 January too.
   - Write the cause on the pull request in one sentence, then mend it in `src/list/line.mjs` only.
   - Keep the agreed form, "due back on 1 January". Do not remove, skip or loosen the test case.
   - Run the test and the linter once.
   - If both pass, do the page in point 1 and finish.
   - If either fails, or the mend needs another file or a choice the plan does not settle, change nothing more. Send me the output and the cause.

**Reasons**
- `writes` binds: what it does not name is not changed. So the plan is changed first, and in the same pull request.
- A work plan must bring up to date any page that describes what it changes. This plan has no `update_after`, which is a gap in the plan.
- The letter is a different thing that members receive, and the only criterion here is about the line in the list.
- The limit is two fixes and reruns together. The third calls for a step back by the Coordinator, not for the end of the job.
- The rules do not define a "fix". I count each mend of the delivered work after a check failed, so counting the import is my judgement.
- The same limit covers all of `due-back-1`. Its file and job 01 are not in this copy, so I could not check that count; this step back serves for both levels.
- I have not seen the code, the test or the desk page, so I rely on Kestrel's account of them. That is why only one bounded fix is allowed.
