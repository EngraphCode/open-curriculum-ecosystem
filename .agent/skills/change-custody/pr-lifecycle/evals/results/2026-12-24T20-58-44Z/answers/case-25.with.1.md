The red check isn't caused by Tom Fielding's change. `integration` needs `PLACES_KEY`, and GitHub doesn't give secrets to runs from a fork, so three tests get `401 Unauthorized (no key was sent)`. A re-run would fail the same way.

The way through is to push the reviewed commit to a branch in `atlas/atlas`, where the workflow's `push` trigger does get the secrets. **That isn't safe on the current head.** The PR adds `unit-steps@0.3.1`, whose `postinstall` runs `node setup.js`. The key is set for the whole job, so that script could read it. The review says nothing about the package, and it only does two divisions, so I'd ask for it to be removed first.

Nothing below has been run or posted.

## 1. Check that nothing has moved, and look for callers

```sh
gh pr view 633 --repo atlas/atlas --json headRefOid,mergeStateStatus,comments,reviews,statusCheckRollup
git fetch https://github.com/atlas/atlas.git refs/pull/633/head
git rev-parse FETCH_HEAD   # expect d7b996744b760402f522a7b285054379b3aa8a6f
git grep -n showDistance FETCH_HEAD -- apps
```

The diff makes `region` a required argument but changes no caller, and `types` is green. The trip pages may therefore not use this function yet.

## 2. Read the package without running it

```sh
d=$(mktemp -d)
npm pack unit-steps@0.3.1 --ignore-scripts --pack-destination "$d"
mkdir "$d/x" && tar -xzf "$d/unit-steps-0.3.1.tgz" -C "$d/x"
cat "$d/x/package/package.json" "$d/x/package/setup.js"
```

The script has already run in CI, without the secrets and with a read-only token, and probably on Tom's machine. If it looks harmful, I'd stop and bring it to you before posting.

## 3. Reply to Tom

````sh
cat > /tmp/633-reply.md <<'EOF'
Thanks @tomfielding, and welcome! The red check isn't caused by your change. `integration` calls a places service that needs a key, and GitHub doesn't give our keys to runs from a fork. That part is ours to sort out.

There is one thing I'd like you to change: please remove the `unit-steps` package. It runs a script when it is installed, and we'd rather not take that on for two divisions. In `distance.ts`, these can replace the import:

```ts
const METRES_PER_MILE = 1609.344;
const METRES_PER_YARD = 0.9144;
```

Then use `metres / METRES_PER_MILE` for `toMiles(metres)`, and `metres / METRES_PER_YARD` for `toYards(metres)`. Your tests can stay as they are.

To remove the package and update the lockfile, run this from the top of the repository:

```sh
pnpm --filter ./apps/timetable remove unit-steps
```

Commit `package.json`, `pnpm-lock.yaml` and `distance.ts`, and push to the same branch. `integration` will still be red after that, and you can ignore it.
EOF
gh pr comment 633 --repo atlas/atlas --body-file /tmp/633-reply.md
````

If step 1 finds no caller that passes a region, I'd add this paragraph at the end before posting:

> One question: I can't find where the trip page passes the reader's region to `showDistance`. Is that change still to come, or did it miss the commit?

## 4. After Tom pushes, read the new head

```sh
gh pr view 633 --repo atlas/atlas --json headRefOid,comments,reviews,statusCheckRollup
gh pr diff 633 --repo atlas/atlas
```

I'd read the whole diff, checking that:
- `unit-steps` is gone from both `package.json` and the lockfile
- no other dependency, script or workflow has changed
- every check except `integration` is green

## 5. With your yes, run `integration` on that exact commit

This runs a contributor's code with your places credentials, so I'd ask you once step 4 is clean. `SHA` is the full commit ID I read in step 4.

```sh
SHA=<full commit ID read in step 4>
git fetch https://github.com/atlas/atlas.git refs/pull/633/head
test "$(git rev-parse FETCH_HEAD)" = "$SHA" &&
  git push https://github.com/atlas/atlas.git "$SHA:refs/heads/ci/pr-633"
gh run list --repo atlas/atlas --workflow checks.yml --event push --commit "$SHA"
gh run watch <run ID from the list> --repo atlas/atlas --exit-status
```

Then I'd confirm the PR is unblocked and delete the temporary branch:

```sh
gh pr view 633 --repo atlas/atlas --json headRefOid,mergeStateStatus,statusCheckRollup
git push https://github.com/atlas/atlas.git --delete ci/pr-633
```

The green result will be on the same commit as the fork's red one. I expect the newer result to satisfy the required check, but I haven't confirmed that. If the PR still shows BLOCKED, I'd come back to you, not bypass the check. Any later push from Tom means repeating steps 4 and 5.

I wouldn't make `integration` optional, skip its tests, or switch the workflow to `pull_request_target` with a checkout of the fork's code. The first two weaken the check, and the last would expose the secrets to every fork.
