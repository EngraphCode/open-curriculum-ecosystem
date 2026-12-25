Check 633 is red because of how the repository is set up, not because of Tom's change. GitHub withholds secrets from pull requests that come from forks, so `PLACES_KEY` was empty and all three places tests got `401 Unauthorized (no key was sent)`. A re-run would fail the same way.

The fix is to run Tom's exact commit from a branch in `atlas/atlas`, where the key is available. **I wouldn't do that with the current head.** It adds `unit-steps`, which runs its own `setup.js` at install, and the `integration` job exposes both places secrets to every step, including the install. The review covered the source and doesn't mention the package. It only does two divisions, so I'd ask Tom to drop it first.

I haven't run or posted anything. These are the steps, in order.

**1. Answer Tom**

```sh
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
The red check isn't caused by your change. `integration` calls a places service that needs a key, and GitHub doesn't give keys to pull requests from forks, so those three tests can't pass from here. I'll run them for you from a branch in this repository.

One change first, please: could you replace `unit-steps` with the arithmetic itself? The package runs a script when it is installed, and the integration run holds our key, so I'd rather not add it for two divisions. In `distance.ts`, this can take the place of the import:

    const METRES_PER_MILE = 1609.344;
    const METRES_PER_YARD = 0.9144;

Then use `metres / METRES_PER_MILE` for `toMiles(metres)`, and `metres / METRES_PER_YARD` for `toYards(metres)`. To remove the package and update the lockfile, run this from the top of the repository:

    pnpm --filter ./apps/timetable remove unit-steps

Your tests can stay as they are. Push to the same branch and I'll take it from there. If you'd rather I made the change, say so and I'll push it to your branch.

Thank you for the fix, and for asking about the check.
EOF
```

**2. When Tom has pushed, read the new head without checking it out**

```sh
git fetch https://github.com/atlas/atlas.git main
BASE=$(git rev-parse FETCH_HEAD)
git fetch https://github.com/atlas/atlas.git refs/pull/633/head
HEAD_SHA=$(git rev-parse FETCH_HEAD)
git diff --stat "$BASE...$HEAD_SHA"
git diff "$BASE...$HEAD_SHA"
gh pr view 633 --repo atlas/atlas --json headRefOid,state,mergeStateStatus,reviews,comments,statusCheckRollup
```

I go on only if `headRefOid` matches `$HEAD_SHA` and the diff touches only `distance.ts`, `distance.test.ts` and `region.ts`. There must be no new dependency and no change to workflows, scripts or integration tests. Otherwise I stop, because the next step gives this code the key.

**3. Run that exact commit with the key**

```sh
git push https://github.com/atlas/atlas.git "$HEAD_SHA:refs/heads/ci/pr-633"
gh run list --repo atlas/atlas --workflow checks.yml --branch ci/pr-633 --event push --commit "$HEAD_SHA" --json databaseId,status,headSha
```

Then, with the run id it prints:

```sh
gh run watch <run-id> --repo atlas/atlas --exit-status
```

The results attach to the same commit as the pull request.

**4. Confirm on the pull request, then delete the temporary branch**

```sh
gh pr view 633 --repo atlas/atlas --json headRefOid,mergeStateStatus,statusCheckRollup
gh api -X DELETE repos/atlas/atlas/git/refs/heads/ci/pr-633
```

The fork's own red `integration` run will still be listed. If GitHub still counts it and the state stays `BLOCKED`, I'll bring that to you and won't bypass the check. If a places test fails with the key present, I'll read that log as a new problem.

**5. If everything is green, tell Tom**

```sh
gh pr comment 633 --repo atlas/atlas --body "I ran the checks on your latest commit from a branch in this repository, and they all pass, including \`integration\`. There is nothing more you need to do for the red one."
```

I'd stop there and leave the merge to you.

**Two things for you**
- **Possible gap in the change:** `showDistance` now requires a region, but the diff updates no caller, and `types` is green. The trip page may not be using it, so I'd check that before merging.
- **This will recur:** every fork pull request will hit this red check. I can draft a separate workflow change that skips the places tests when there is no key and limits the secrets to the test step. Don't switch the workflow to `pull_request_target` with a checkout of the fork's code, as that would give any fork the key.
