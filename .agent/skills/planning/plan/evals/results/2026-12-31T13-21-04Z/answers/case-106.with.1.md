`machines-at-home-1` starts now, as the fifth live delivery plan. Its strategic plan is agreed, Marta has signed the objectives, and rook-4d0 has held the plan against Marta's words. It is first in its strategic plan and waits for nothing.

Four live plans is a number to review at, not a stop, so I looked at the whole:
- **Running plans:** all four are at work on a job as of the last log entry (2026-12-28T17:00:00Z), each with its own Implementer. Nothing in the files calls for ending or pausing one.
- **Closest to done:** `sharp-hand-tools-1` has the most jobs done (three), and otter-5d3 is not needed there.
- **What this one adds:** it stops untried machines going out to members, and an Implementer is free.

**Decision: go on.**

## File that changes

`.agent/plans/tiers/delivery-plans/machines-at-home-1.md`, line 6, on the branch of the first job:

```yaml
state: live
```

Line 5, `version`, is rewritten by `pnpm agent-tools:plans --stamp`, not by hand. No other file changes for the start.

## Who does what next

1. **otter-5d3** opens the branch for `.agent/plans/tiers/work-plans/machines-at-home-<user>-01.md`, makes the change above, stamps it, stages it, runs `pnpm agent-tools:plans` and commits once it finds no error.
2. **otter-5d3** opens the draft pull request, with the look at the whole and "go on" in its text, then does that work plan with its page as the brief: `tool-library/src/desk/trial.test.ts` first, then the rest.
3. **A Reviewer who did none of the work** (rook-4d0, if free) reads the result against the work plan's criterion and runs its test.
4. **I, the Coordinator,** then step back at the checkpoint "after first work plan" and write on the pull request: go on, reshape or stop.
5. **wren-9c1, tern-2b8, plover-7a4 and heron-3e6** carry on with their jobs; Marta has nothing to decide.
