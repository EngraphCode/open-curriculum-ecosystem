**To Kestrel:**

**1. Files**

- **`docs/desk/reading-the-list.md`: yes, in this job and the same pull request.** Change the plan before you touch the page:
  1. In `due-back-1-02.md`, add `tool-library/docs/desk/reading-the-list.md` to `writes`.
  2. Add an `update_after` entry with `id: new` and that same path.
  3. Run the plans command with `--stamp`, stage the plan, run the command again without `--stamp`, and mend any error it names in the plan.
  4. Commit the plan, then change only what this job makes wrong on the page.
- **`src/letters/reminder.mjs`: no.** Leave it as it is and don't add it to `writes`. Our criterion is only about the line in the list, and nobody has asked for the letter to change.

**2. Fixes**

You have made two: the mend to the code and the unused import. The path in your timing script doesn't count, because the script is not part of what this job delivers. Mending 1 January would be the third, so you were right to stop and ask. It would also be the third for all of `due-back-1`.

I have now taken the step back that a third fix calls for. The job still serves its purpose: a member must be able to trust the day in the line, on 1 January too. We go on, with one more mend:

- **Make it if** the cause is in `src/list/line.mjs`, and the mend leaves nothing to choose and keeps the agreed form, "due back on 1 January". Then run the whole test and the linter again.
- **Otherwise change nothing** and send me the cause. That includes a cause in another file, or a test that you think is wrong. Do not loosen the test or take the case out.
- **If anything still fails after this mend, stop.** Send me the output and make no further fix.

When all passes, tell me what the cause was. The job is not `done` until the test passes in full and a Reviewer who did none of the work has checked the criterion.

**Reasons**

1. What `writes` does not name is not changed, and a page that the job makes wrong belongs in both `update_after` and `writes`.
2. This plan serves an agreed delivery plan, so adding the page needs no new yes from the owner.
3. The letter is new work that no criterion here needs, so it is left, with the reason given.
4. The limit is two fixes and reruns together, per work plan and across the delivery plan. No other job has used any, so both stand at two.
5. The rules don't define a "fix" closely. I count what puts right the job's own output after a check fails: the import does, the script does not.
6. A third fix calls for a step back, not an end to the job. That decision is the Coordinator's, so I made it here.
7. The mend has conditions because I have not seen the cause: this copy holds only the plan and a README, not the code or the test.
