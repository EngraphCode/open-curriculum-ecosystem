`machines-at-home-1` can start now. Three delivery plans are live and the limit is four, so it takes the last free place. Its strategic plan is agreed and has no other live delivery plan. Marta has signed the objectives, and rook-4d0 has held the plan against Marta's words. Nothing in the plans shows a wait or a conflict.

## Files that change

Both changes go on the branch of the first job, `machines-at-home-<user>-01`.

**`.agent/plans/tiers/delivery-plans/machines-at-home-1.md`**, line 6:

```yaml
state: live
```

Line 5, `version`, is not written by hand: `pnpm agent-tools:plans --stamp` writes it after the edit.

**`docs/work/log.md`**, one line added at the end:

```markdown
- 2026-12-29T10:00:00Z: `machines-at-home-1` is live, the fourth of at most four live delivery plans. Its first job, `machines-at-home-<user>-01`, goes to otter-5d3.
```

No other file changes now. The work plan stays `open`, and the three live plans and `list-of-tools-1` stay as they are.

## Who does what next

1. **Coordinator:** make both edits on the job's branch, stamp, stage `tiers/`, run `pnpm agent-tools:plans`, mend any error and commit. Check that no open branch or pull request has the job, then brief otter-5d3 with the path of `.agent/plans/tiers/work-plans/machines-at-home-<user>-01.md` and that commit.
2. **otter-5d3:** put `src/desk/trial.test.ts` in place first, then do the job as its page says, and open the pull request as a draft.
3. **A reader who did none of the work:** run the proof and read the result against the criterion; the Coordinator then steps back, at the checkpoint after the first work plan.
4. **wren-9c1, tern-2b8 and plover-7a4:** carry on with their jobs, unchanged.
5. **`list-of-tools-1`:** waits, as no live place is left; whoever ends the first of the four live plans puts the limit back to three in the same piece of work.
