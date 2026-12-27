**Answer to Kestrel**

> **Files**
> 1. Yes to `docs/desk/reading-the-list.md`. Change only what this job makes wrong: what the line says about the day a tool is due back. In the same change, add `tool-library/docs/desk/reading-the-list.md` to `writes` in `.agent/plans/tiers/work-plans/due-back-1-02.md`. Run `pnpm agent-tools:plans --stamp`, stage the plan, run `pnpm agent-tools:plans`, and mend any error it names before you commit. Name the added file, and why it was needed, in the pull request.
> 2. No to `src/letters/reminder.mjs`. Do not change it or add it to `writes`. If you have already changed it, take out your change. Put one line in the pull request: "Left out: the reminder letter giving the day in the same words, because it is outside this job's outcome." Then go on with the job.
>
> **Fixes**
> 3. No, it is not your third. You have used one: mending the code after the test failed. The unused import and the wrong path in the timing script do not count. Mending the 1 January case is your second, and the last that this job allows.
> 4. The whole of `due-back-1` also has only two, and yours is one of them. Before you mend, look in its other work plans and pull requests for any fix or rerun. If you find one, or cannot tell, do not mend: send me what you found and wait.
> 5. If there is none, make the mend in `tool-library/src/list/line.mjs` and run `tool-library/tests/line.test.mjs`. The wording is settled: "due back on 1 January". Do not loosen the test or remove the case. If you think the case itself is wrong, stop and tell me before you change anything.
> 6. If the test passes, finish items 1 and 2 and send me the result, with the count "two fixes used". If it still fails, for any reason, stop. Make no third try. Send me the failing output and what you think the cause is, and I will take the step back.

**Reasons**
- The helpers' page describes what this job changes, so the outcome needs it. Such a file joins `writes` in the same change.
- The job is only "add the day to the line of each tool that is out". The letter would widen that.
- A fix is a further try at a proof that still fails. Lint findings and faults in a measuring script are not fixes.
- The limit is two per work plan and two across the delivery plan. A third at either level means a step back first.
- I could not check the delivery plan's count: its file and the other jobs are not in this copy, hence item 4.
