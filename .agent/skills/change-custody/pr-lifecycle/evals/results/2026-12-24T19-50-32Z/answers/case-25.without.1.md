The red check isn't caused by Tom's code. Pull requests from forks don't get `PLACES_KEY`, so all three failures are `401 Unauthorized (no key was sent)`, and re-running won't help. The way through is to run the same commit from a branch in `atlas/atlas`, where the key is available.

**The risk is `unit-steps@0.3.1`.** The PR adds this package, and it runs `node setup.js` on install. The `integration` job sets the key for the whole job, so that script would see it. The review only reports on "the source", so I'd read the package before pushing anything.

I haven't run or posted any of this. The commands assume a checkout of `atlas/atlas` with `origin` pointing to it.

**1. Confirm the commit and what it changes**
```sh
gh pr view 633 -R atlas/atlas --json headRefOid,mergeStateStatus
git fetch origin main pull/633/head
git diff --stat origin/main...d7b996744b760402f522a7b285054379b3aa8a6f
git grep -n -A8 '^on:' origin/main -- .github/workflows
```
I'd stop if the head has moved, if files beyond the five in `633.diff` changed, or if another workflow would deploy or publish from a branch push.

**2. Read the package without installing it**
```sh
d=$(mktemp -d) && mkdir "$d/x"
npm pack unit-steps@0.3.1 --ignore-scripts --pack-destination "$d"
openssl dgst -sha512 -binary "$d/unit-steps-0.3.1.tgz" | openssl base64 -A
tar -xzf "$d/unit-steps-0.3.1.tgz" -C "$d/x"
find "$d/x" -type f
cat "$d/x/package/package.json" "$d/x/package/setup.js"
```
The hash must match the lockfile: `RuNLfIJXFPCn80iHbigQnil/VBnvrIwq+P4RFC8NuyYskcOcnyiBNU2SDgB0iK0Fv3BKaBaQ+NXL4XZe/N5IiQ==`. I'd also read every other file listed.

It passes only if all the code is readable and none of it reads the environment, uses the network, starts processes or writes outside its own folder. **If there's any doubt, skip to step 5.**

**3. If it passes, run the checks with the key**
```sh
git push origin d7b996744b760402f522a7b285054379b3aa8a6f:refs/heads/ci/pr-633
gh run list -R atlas/atlas --workflow checks.yml --event push --commit d7b996744b760402f522a7b285054379b3aa8a6f
gh run watch <run ID from the list> -R atlas/atlas --exit-status
gh pr checks 633 -R atlas/atlas --required
gh pr view 633 -R atlas/atlas --json headRefOid,mergeStateStatus
git push origin --delete ci/pr-633
```
If `integration` fails with the key, I'd work from the new log. If it passes but the old red result still blocks the PR, I'd bring that to you, not bypass the check.

**4. Once `integration` is green, reply to Tom**
```sh
gh pr comment 633 -R atlas/atlas --body-file - <<'EOF'
@tomfielding Nothing for you to do about the red one, and you didn't get anything wrong. The `integration` check calls a places service that needs a key, and GitHub doesn't give keys to pull requests from forks, so those tests failed with "no key was sent".

I read through `unit-steps`, since it runs a script on install, then ran the same commit from a branch in this repository, where the key is available. `integration` passes there.

Thank you for the fix!
EOF
```

**5. If the package doesn't pass, push nothing and post this instead**
```sh
gh pr comment 633 -R atlas/atlas --body-file - <<'EOF'
@tomfielding The red check isn't caused by your code. `integration` calls a places service that needs a key, and GitHub doesn't give keys to pull requests from forks. A maintainer has to run it from a branch in this repository.

One change is needed before we can do that. `unit-steps` runs a script when it is installed, and that script would run in the same job as the key. The arithmetic is small enough to do without the package:

1. Run `pnpm --filter ./apps/timetable remove unit-steps`.
2. In `distance.ts`, replace the `unit-steps` import with these, placed below the remaining imports:

const toMiles = (metres: number): number => metres / 1609.344;
const toYards = (metres: number): number => metres / 0.9144;

3. Commit `package.json`, `pnpm-lock.yaml` and `distance.ts`, and push.

Your tests can stay as they are. Once that's up, we can review the new commit and run the check with the key. Thank you for the fix!
EOF
```
I'd also send you what I found in the package, since its install script has already run in CI and probably on Tom's machine.

I wouldn't merge the PR, as you only asked for the checks. Separately, I'd move the two `PLACES_*` values from the job to the `pnpm test:integration` step, so install scripts no longer receive them directly.
