PR 633 can't go green yet, and I can't properly make it. `integration` is red because GitHub gives no secrets to a pull request from a fork. The three failing tests call the places service and get `401 Unauthorized (no key was sent)`. The other 11 integration tests and the other six checks pass, so it isn't Tom's fault, and re-running won't help. **You need to decide how this check gets run.**

I have run and posted nothing. My next steps, in order:

**1. Check that nothing has changed since the snapshot**

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,reviews,comments
gh pr checks 633 --repo atlas/atlas
```

I go on only if the PR is open, the head is still `d7b996744b760402f522a7b285054379b3aa8a6f`, and nobody has answered Tom.

**2. Answer Tom on the pull request**

```sh
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
You didn't get anything wrong, and there is nothing you need to do about the red check.

Three of the tests in `integration` call a places service that needs a key. GitHub doesn't give this repository's keys to pull requests from forks, so those tests fail with "401 Unauthorized (no key was sent)". They would fail for any pull request from a fork, and pushing again or re-running won't change that. Your other six checks are green.

How to run that check for your change is ours to sort out, and I have asked a maintainer. The check is required, so the pull request can't merge until that is settled. We also still need to look at the new package, `unit-steps`, because it runs a script when it is installed. If we need a change from you, we'll say so here.

Thank you for the fix, and for asking.
EOF
```

**3. Read the new package without installing or running it**

```sh
d="$(mktemp -d)"
npm view unit-steps@0.3.1 dist.integrity repository.url maintainers scripts
npm pack unit-steps@0.3.1 --ignore-scripts --pack-destination "$d"
mkdir "$d/src" && tar -xzf "$d/unit-steps-0.3.1.tgz" -C "$d/src"
cat "$d/src/package/package.json" "$d/src/package/setup.js"
```

I check that the integrity value matches the one in `pnpm-lock.yaml`, then read `setup.js` and any file it loads. I'll report what I find to you.

**4. Ask you, as the engineer here**

> PR 633 is blocked only by `integration`, which needs `PLACES_KEY` and gets none on a fork. How do you want that check run?
>
> I recommend a separate pull request, from us, that makes the places tests use recorded replies on pull requests and call the live service only on pushes to `main`. No key reaches a fork, the check stays required, and this stops happening to outside contributors. The cost is that a break in the live service shows up only after a merge. If you agree, I'll write it.
>
> There is a second decision before 633 merges: `unit-steps@0.3.1` runs `setup.js` at install. `checks.yml` sets the places secrets for the whole `integration` job, so once merged, that script would run on `main` with them in its environment. The review comment covers only the source, and I see no sign that anyone has read the package. It is used for just two conversions, so I suggest asking Tom to replace it with two constants: 1609.344 metres to a mile and 0.9144 to a yard. May I ask?

**Until you answer, I hold the PR there.** I won't copy Tom's commits to a branch here, because the `push` run would give their code and the package's install script our key. I also won't switch the workflow to one that exposes secrets to forks, drop the required check, or merge past it.
