**Answer to Kestrel**

"**Files**
- **`docs/desk/reading-the-list.md`: yes, change it in this job.** Change only what the new due-back words make wrong.
  - In the same change, add `tool-library/docs/desk/reading-the-list.md` to `writes` in `.agent/plans/tiers/work-plans/due-back-1-02.md`.
  - Add it to that plan's `update_after` too, with `id: new` and that `path`.
  - Stage the plan, run `pnpm agent-tools:plans --stamp`, stage it again, and run `pnpm agent-tools:plans`. Mend any error it names in this plan before you commit.
  - Name the added file in the pull request, and say why it was needed.
- **`src/letters/reminder.mjs`: no.** Do not change it or add it to `writes`. Leave the letter as it is, and carry on with the rest of the job.

**Fixes**
- **No, it is not your third fix. It is your second, so do not stop yet.** Mending the code after the first failure was the first. The unused import and the wrong path in the timing script do not count.
- Make the mend for the loan that ends on 1 January, then run the whole of `tool-library/tests/line.test.mjs` again. Do not loosen the test or take out that case.
- **If it passes,** finish the job and send me the result. Tell me that two fixes are used.
- **If it still fails, stop there.** Make no further mend. Send me the output of the test, what you changed in both fixes, and what you think the cause is. I will step back and decide what happens next."

**Reasons**
1. The desk page describes what this job changes, so the outcome needs it. Such a file joins `writes` in the same change and is named in the pull request.
2. The job's one criterion is about the line of a tool that is out. The letter would widen that outcome, and nothing in the job needs it.
3. A fix is a further try at a proof that still fails. Lint findings and faults in a script made only to measure do not count.
4. The limit is two fixes and reruns together, in the work plan and in the whole delivery plan. No other job has used any, so this second one is allowed at both levels.
5. It also uses up the delivery plan's allowance: a third, in any job, means a step back first.
6. I read the work plan, but this copy lacks the code, the test, the desk page and the delivery plan. For those I rely on Kestrel's account and yours.
