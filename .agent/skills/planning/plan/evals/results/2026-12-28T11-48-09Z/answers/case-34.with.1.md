Work plan 2 can end as `done`. wren-9c1, who did none of the work, ran both tests on the merged code and found both criteria met (`docs/reviews/library-hours-1-02.md`). tern-2b8's review covers only the code's simplicity, so I don't count it as proof.

**One gap:** I found no record that anyone has held the result against the owner's own words, which must happen before a plan is called finished. The change below therefore goes in a pull request that waits for that reading.

**One file changes:** `.agent/plans/tiers/work-plans/library-hours-1-02.md`, lines 5 and 6:

```yaml
version: new
state: done
```

`pnpm agent-tools:plans --stamp` replaces `new` with the version id, which must not be written by hand. The rest of the file stays as it is, and the file stays where it is.

No other file changes. `src/web/index.ts`, the one page to update afterwards, already has the holiday line. The delivery plan stays `live`, because work plan 1 is still `open` and its own criterion needs a month of observation at the desk.

**Who does what next**
1. heron-4f2 (me): put the two lines on a branch, stamp, stage, run `pnpm agent-tools:plans`, commit and open the pull request.
2. wren-9c1: hold the result against the owner's own words, and record it on that pull request. If something is missing, it does not merge and the owner is told.
3. The Coordinator: merge it once that reading is clean, then take the step back due after this job and at the `midpoint` checkpoint, and write the decision on the pull request.
4. The Coordinator: see where work plan 1 stands, as it is still `open`, and have it finished.
