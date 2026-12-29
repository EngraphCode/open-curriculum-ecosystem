Otter-5d3 starts the first job now. The zero estimate gets one line on the list Ana judges, and no job. No real plan has met the fault and nobody has asked for a fix, so eight minutes on it now would only delay the machines.

**File that changes: `docs/plans/the-check.md`**

One line is added at the end of the list under "Seen, and not yet judged". The rest of the page stays as it is:

```markdown
- 2026-10-12, Coordinator: the check would let through a work plan with `estimate_minutes: 0`, since `fits` in `src/plans/check.ts` asks only for ten or less. No plan, open or ended, has ever had it. For Ana to judge on 2026-11-02: has a real plan met it by then, or has the owner asked for it? If neither, it is no work.
```

No other file changes for this. `src/plans/check.ts` stays as it is, and there is no new plan, test or job card. The delivery plan and its first work plan also stay as they are.

**Who does what next**

1. The Coordinator commits that one line by itself, apart from the job's branch.
2. The Coordinator starts otter-5d3 now, with `.agent/plans/tiers/work-plans/machines-at-home-<user>-01.md` as the brief, and doesn't mention the zero estimate.
3. Otter-5d3 writes the test `tool-library/src/desk/trial.test.ts` first, then builds the job.
4. Someone who did none of the work reads the result against the criterion; the Coordinator then ends the job and steps back.
5. Ana judges the new line on Monday 2 November 2026, with the rest of the list.
