**No file changes.** I can't close work plan 2 yet, so `.agent/plans/tiers/work-plans/library-hours-1-02.md` stays open, still taken by me.

The code is merged and my log records both tests passing. But before work is called done, a Reviewer who did none of it must read each criterion, with its proof run as written. A closing from 28 December 2026 must also name that judge and link to their words. The only review on file, by tern-2b8, covers whether the code is simple to change, and says it did not look at what the work plan asks for. I can't judge my own work, so writing `closed` now would claim a judgement nobody has made.

**Who does what next**
1. Coordinator: give work plan 2 to a Reviewer who did none of the work; tern-2b8 could do it, but needs to make a new reading.
2. That Reviewer: run `src/web/holiday-line.test.ts`, judge #c1 (says closed) and #c2 (names the day it opens again), and post the finding at an address that can be linked.
3. heron-4f2, if both are met: add `closed` to the work plan with `at` (the clock time then), `as: done`, `judged_by` and `judgement` (one sentence and the address), stage it, run `pnpm agent-tools:plans`, then commit.
4. heron-4f2, if either is missed: keep the plan open, fix it, and ask for another reading.
5. Coordinator, once it is closed: make the step back, which is also the midpoint; the delivery plan stays `live`, as work plan 1 is not closed either.
