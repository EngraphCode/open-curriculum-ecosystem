**`machines-at-home-1` can start now.** Three delivery plans are live and the limit is four, so the last place is free. No other plan under its strategic plan is live, and it is first by `place`. Its strategic plan is agreed, Marta has signed the objectives, and rook-4d0 has held the plan against Marta's words.

## File that changes

One file changes, on the branch of the first job: `.agent/plans/tiers/delivery-plans/machines-at-home-1.md`

Line 6 will read:

```yaml
state: live
```

Line 5, `version`, also changes, but `pnpm agent-tools:plans --stamp` writes it, never a hand. The work plan `machines-at-home-<user>-01` stays `open`, and the other plans stay as they are.

## Who does what next

1. **otter-5d3** makes the job's branch, changes line 6, then runs `pnpm agent-tools:build`, `pnpm agent-tools:plans --stamp` and `pnpm agent-tools:plans`. If there is no error, they commit and open a draft pull request; if there is one, including a clash with another open job's files, they stop and tell me.
2. **otter-5d3** then does `.agent/plans/tiers/work-plans/machines-at-home-<user>-01.md`, with that page as the whole brief: first the test in `src/desk/trial.test.ts`, then the rest (estimate: 8 minutes).
3. **rook-4d0**, or another who did none of the work, reads the result against the criterion and runs its proof. I then step back, and write on the pull request whether we go on, reshape or stop.
4. **wren-9c1, tern-2b8 and plover-7a4** carry on with their jobs. `list-of-tools-1` waits, as all four places are now taken.
5. **Whoever ends the first of the four live plans** puts the limit back to three in the same piece of work, so that end frees no place for `list-of-tools-1`.
