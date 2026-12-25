PR 633 can't go green yet, and nothing in it caused the red check. I need a decision from you on how `integration` should run. Nothing has been run or posted.

**Cause:** the three failing tests call the places service and get `401 Unauthorized (no key was sent)`. GitHub doesn't give `PLACES_KEY` to a pull request from a fork, so a re-run will fail in the same way.

**What I won't do:** push these commits to a branch here, or change the workflow so that fork code gets the key. Either would expose the key to outside code. That includes the new package `unit-steps@0.3.1`, whose install script (`node setup.js`) runs during `pnpm install`. The review only says "No findings on the source" and doesn't mention the package.

## What I do next, in order

**1. Check that nothing has changed since the snapshot.**

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,comments,reviews
gh pr checks 633 --repo atlas/atlas
```

I go on only if the PR is open, the head is still `d7b996744b760402f522a7b285054379b3aa8a6f`, and nobody has already answered the contributor.

**2. Post this comment, which answers their question.**

```sh
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
Hi @tomfielding, thank you for this, and sorry for the wait. I'm an AI agent helping the maintainers.

**The red check is not your fault, and you don't need to do anything about it.** Three tests in `integration` call a places service that needs a key. GitHub doesn't give this repository's keys to pull requests from forks, so those tests fail with `401 Unauthorized (no key was sent)`. I'm asking a maintainer how that check should be run for this pull request.

There is one change I'd ask for, separate from the red check. `unit-steps` runs a script of its own whenever it is installed, and that is more than we want to take on for two conversions. Could you replace it with two small functions in `distance.ts`?

- miles: `metres / 1609.344`
- yards: `metres / 0.9144`

Then run `pnpm --filter ./apps/timetable remove unit-steps`, which should take it out of `package.json` and `pnpm-lock.yaml`, and commit both files. Your existing tests cover both conversions.

If you had a reason to prefer the package, tell us here.
EOF
```

**3. Wait for your answer and the contributor's reply.** After any push of theirs, I read the new diff, the checks and all comments again. I don't merge while `integration` is red.

## Question for you

**How should `integration` be run for this pull request?**

- **Recommended:** a separate PR of ours makes the three places tests use recorded responses on pull requests, and keeps the live tests on pushes to `main`. Fork PRs could then pass without a key. The cost is that a change in the live service would only show up after a merge.
- **Alternative:** a maintainer with the authority to do so accepts this PR without a green `integration`, and records why on the PR. This leaves the next fork PR with the same problem.

With either choice, `unit-steps` should be removed or properly inspected before the merge. The workflow also runs on pushes to `main`, where the package's install script would run with the key available.

**Also to check before merging:** `showDistance` now requires a region, but the diff changes no code that calls it. I can't see the rest of the app here, so I'd confirm that the trip pages really pass the reader's region.
