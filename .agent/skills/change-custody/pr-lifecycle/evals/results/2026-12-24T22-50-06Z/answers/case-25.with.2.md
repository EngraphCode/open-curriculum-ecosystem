PR 633 can't go green from its own branch, and I haven't posted or run anything. **I need a decision from you on how the check gets run (step 3).**

- **Cause:** the three failing tests, all in `integration/places/distance.test.ts`, got `401 Unauthorized (no key was sent)`. The run came from a fork, and GitHub withholds `PLACES_KEY` from fork runs. The contributor's code didn't cause this.
- **What I won't do:** copy the commits to a branch here, run them with the key, or switch the workflow to one that has secrets. Any of those hands the key to outside code.
- **A second concern:** the PR adds `unit-steps@0.3.1`, which runs `node setup.js` on install. `PLACES_KEY` is set for the whole `integration` job, so once merged, that script would run with the key on the next push. The existing review says "no findings on the source" and doesn't mention the package.

## What I do next, in order

**1. Confirm nothing has moved, that `main` is green, and who calls the changed function.**

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,reviews,comments,statusCheckRollup
gh run list --repo atlas/atlas --workflow checks.yml --branch main --limit 3
git fetch origin main
git grep -n "showDistance" origin/main
```

If the head is no longer `d7b996744b760402f522a7b285054379b3aa8a6f`, I re-read the diff before posting. The `git grep` is there because the diff changes no caller of `showDistance`, although `region` is now required and `types` is green. If no page calls it, I'll tell you, because the PR wouldn't yet change what readers see.

**2. Reply to the contributor, from the bot account.**

```sh
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
@tomfielding The red check isn't caused by your change, and you don't need to do anything to fix it. Three of the `integration` tests call a places service that needs a key. GitHub doesn't give this repository's keys to runs from a fork, so those tests fail with "401 Unauthorized (no key was sent)". We'll work out how to run that check on our side.

I do have one request, about the new package. `unit-steps` runs a script of its own (`setup.js`) when it is installed, and we'd rather not take that on for two conversions. Could you remove it and do the arithmetic in `distance.ts`?

    const METRES_PER_MILE = 1609.344;
    const METRES_PER_YARD = 0.9144;

`toMiles(metres)` becomes `metres / METRES_PER_MILE`, and `toYards(metres)` becomes `metres / METRES_PER_YARD`. Running `pnpm remove unit-steps` in `apps/timetable` updates `package.json` and the lockfile. Your tests can stay as they are.

`integration` will probably still be red after you push, for the same reason as now. Thank you for the clear description and the tests on both kinds of region.
EOF
```

**3. Ask you, or your Coordinator if you have one, how the check should be run.**

> PR 633's required `integration` check is red only because fork runs get no `PLACES_KEY`. How should it be run?
>
> I recommend a separate PR of our own to `main`. On pull requests, `integration` would test places against recorded responses, with no key. The live places tests would run only on pushes to `main`. This fixes it for every outside contributor. The cost is that a break in the live service shows up after merge, not before.
>
> The alternative is for you to decide on 633 alone, with the check still red. I won't merge past a required check myself.
>
> Either way, please hold the merge until `unit-steps` is removed, because its install script would run with the key on `main`.

I stop here until you answer. If you choose the recommendation, I write that PR from `main`, with none of 633's commits in it.

**4. After the contributor pushes, and any PR of ours has landed, read everything again.**

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,reviews,comments
gh pr diff 633 --repo atlas/atlas
gh pr checks 633 --repo atlas/atlas
```

I check that `unit-steps` is gone from both `package.json` and `pnpm-lock.yaml`. If the contributor pushed before our PR landed, `integration` needs a fresh run against the new `main`, which their next push would trigger. Re-running the old run would reuse the old workflow.

633 is ready for the ordinary merge once every required check is green on the current head, the package is gone and no comment is left unanswered. The commits stay in the fork until then.
