`machines-at-home-1` can start now. Three delivery plans are live, so it takes the fourth and last live place, and nothing under way has to pause. Its strategic plan is agreed, Marta has signed its objectives, and rook-4d0, who did not make the plan, has held it against what Marta said.

**One file changes**, on the branch of the plan's first job, `machines-at-home-<user>-01`:

`.agent/plans/tiers/delivery-plans/machines-at-home-1.md`, line 6:

```yaml
state: live
```

The stamp command then rewrites `version` on line 5; nobody writes it by hand. No other file changes to start the plan, and the work plan stays `open`.

**Who does what next**

1. Coordinator: on that branch, make the change, run `pnpm agent-tools:plans --stamp`, stage it, run `pnpm agent-tools:plans`, mend any error and commit. Check that no open branch or pull request already has the job.
2. Coordinator: then start otter-5d3, with that checkout and `.agent/plans/tiers/work-plans/machines-at-home-<user>-01.md` as the brief, adding nothing to the job.
3. otter-5d3: put the test in `src/desk/trial.test.ts` first, then do the job (estimate: 8 minutes), and open the pull request as a draft.
4. A reader who did none of the work: run the proof and judge the result against the criterion. The Coordinator then steps back and decides whether to go on, reshape or stop.
5. wren-9c1, tern-2b8 and plover-7a4 carry on as they are; `list-of-tools-1` stays `written` until a live place is free.
