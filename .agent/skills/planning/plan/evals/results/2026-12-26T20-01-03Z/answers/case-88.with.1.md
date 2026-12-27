**To Kestrel:**

No, it is not your third fix. Don't stop: go on and mend the 1 January case.

**Files**

1. **`docs/desk/reading-the-list.md`: yes, change it in this job.** In the same change, edit `.agent/plans/tiers/work-plans/due-back-1-02.md`:
   - Under `writes`, add `- tool-library/docs/desk/reading-the-list.md`.
   - Add this field:
     ```yaml
     update_after:
       - id: new
         path: tool-library/docs/desk/reading-the-list.md
     ```
   - Stage the plan, run `pnpm agent-tools:plans --stamp`, which writes the `id` and `version`, then stage it again. Run `pnpm agent-tools:plans` and mend any error it names in the plan before you commit.
   - Name the added file in the pull request, and say why it was needed.
   - On the page, change only what this job makes wrong.
2. **`src/letters/reminder.mjs`: no.** Do not change it or add it to `writes`. If you have already edited it, take out only your own edits. Note the idea in the pull request as found and not done. I will decide whether it gets a plan of its own.

**Fixes**

1. You have used one: the mend after the test first failed. The unused import and the wrong path in the timing script do not count.
2. Mending the 1 January case is your second fix, and the last that this job and the whole of `due-back-1` allow. Find the cause before you edit, then run `tool-library/tests/line.test.mjs`.
3. Mend the code. Do not remove or loosen the test case. The day stays written as in "due back on 21 November". If the mend would need other wording, stop before you make it and tell me.
4. If the test passes, finish the page and the plan, and send me the result with the test's output.
5. If the test still fails, make no further fix. Send me the output, what you changed and what you think the cause is. I will then step back and assess the goal before anything else is tried.

**Reasons**

1. The desk page describes what this job changes and would be wrong at merge, so the outcome needs it; such a file joins `writes` in the same change.
2. The plan's one criterion is about the line in the list. The letter would widen that outcome, so it stays out.
3. A fix is a further try at a proof that still fails after the last one. Lint findings and faults in a script made only to measure do not count.
4. So the first mend is one, and 1 January is two. The limit is two fixes and reruns together, for the job and for the whole delivery plan.
5. No other job has used any, so this one is allowed, but it leaves none for the rest of `due-back-1`: a third at either level means a step back first.
6. I read the work plan and the planning rules. The code, test, desk page and delivery plan are not in this copy, so I rely on Kestrel's account of them.
