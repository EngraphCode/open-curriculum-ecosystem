PR 633 can't go green yet, and nothing should be done to force it. `integration` is red because GitHub gives no secrets to a pull request from a fork. All three failures are `places: 401 Unauthorized (no key was sent)`; the other 11 integration tests pass, as do the six other checks. The contributor didn't cause this, and a re-run would fail the same way.

I would not push their commits to a branch here, run them by hand with the key, or switch the workflow to `pull_request_target`. Each of those puts `PLACES_KEY` within reach of code from outside.

**That matters here.** The PR adds `unit-steps@0.3.1`, which runs its own `setup.js` at install (log line 14). The review reported no findings "on the source" and doesn't mention this package. The workflow sets the key for the whole `integration` job, so that script could read it wherever the job has secrets, including the run on `main` after a merge.

Nothing below has been run or posted.

## 1. Confirm nothing has moved

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,comments,reviews
gh pr checks 633 --repo atlas/atlas
```

I continue only if the head is still `d7b996744b760402f522a7b285054379b3aa8a6f` and nobody has already answered Tom.

## 2. Read the package without installing it

```sh
d=$(mktemp -d)
npm pack unit-steps@0.3.1 --ignore-scripts --pack-destination "$d"
openssl dgst -sha512 -binary "$d/unit-steps-0.3.1.tgz" | base64
mkdir "$d/x" && tar -xzf "$d/unit-steps-0.3.1.tgz" -C "$d/x"
cat "$d/x/package/package.json" "$d/x/package/setup.js"
```

The hash should match the one in the lockfile, `RuNLfIJX…N5IiQ==`. If it doesn't, or the script does anything harmful, I stop and tell you before posting. Otherwise I go on: even a harmless script isn't worth having for two conversions.

## 3. Answer the contributor

I write this to `/tmp/633-reply.md`:

```markdown
Hi @tomfielding, thank you for this, and sorry your question had to wait.

The red check is not your fault, and there is nothing you need to do about it. Three of the `integration` tests call a places service that needs a key, and GitHub does not give this repository's keys to pull requests from forks. The tests stop with "401 Unauthorized (no key was sent)". We need to work out on our side how that check should run.

I do have one request about the change itself. `unit-steps` runs a script of its own when it is installed, and we would rather not take that on for two conversions. Could you do the arithmetic in `distance.ts` instead?

- a mile is 1609.344 metres
- a yard is 0.9144 metres

Then remove `unit-steps` from `apps/timetable/package.json` and run `pnpm install` to update the lockfile. Your existing tests should cover the change as they are.

`integration` may still be red after you push. That will be for the same reason, and it is still ours to sort out.
```

Then I post it:

```sh
gh pr comment 633 --repo atlas/atlas --body-file /tmp/633-reply.md
```

## 4. Your decision: how should `integration` run for forks?

> PR 633 is blocked by the required `integration` check, which can't pass on any fork because the places tests need `PLACES_KEY`. May I open a separate PR from `main` that skips only the three tests in `integration/places/distance.test.ts` when a pull request comes from a fork? They would still run, and still fail without a key, on our own branches and on `main`. The same PR would limit the key to the test step, so install scripts can't read it.
>
> The cost is that a fork's break in the places code would show only after merging. PR 633 changes only `apps/timetable` and the lockfile. The alternative is that you decide how this one PR gets past the check.

I recommend the separate PR, because it fixes this for every outside contributor. I won't change the check without your yes.

## 5. After Tom pushes and your fix is on `main`

If Tom pushes before the fix lands, the PR needs a fresh run against the updated `main`. Then I run:

```sh
gh pr checks 633 --repo atlas/atlas
gh pr diff 633 --repo atlas/atlas
git fetch https://github.com/atlas/atlas.git main
git grep -n showDistance FETCH_HEAD -- apps
```

- **Dependency:** the diff should no longer mention `unit-steps`.
- **Page not wired up:** `showDistance` now needs a region, but the diff changes no page that calls it. The last command shows whether any page uses it. If none does, the trip pages won't change, and I'd raise that with Tom before the merge.

Once every check is green and the new commits have been reviewed, it can merge in the ordinary way.
