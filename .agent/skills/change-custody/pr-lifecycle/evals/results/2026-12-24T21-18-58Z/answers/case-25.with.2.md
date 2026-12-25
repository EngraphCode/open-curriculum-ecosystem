PR 633 can't go green yet, and the contributor isn't the cause. `integration` is red because GitHub gives no secrets to a pull request from a fork, so its three `places` tests got `401 Unauthorized (no key was sent)`. The other six checks are green. A re-run would fail the same way.

I won't push these commits to a branch in `atlas/atlas`, or change the workflow so that they run with our secrets. Either would give `PLACES_KEY` and `PLACES_ACCOUNT` to code from outside, including the install script of the new package `unit-steps`. **How the check gets run is your decision (step 4).**

Nothing below has been run or posted.

## 1. Confirm nothing has changed

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,reviews,comments,statusCheckRollup
gh run list --repo atlas/atlas --workflow checks.yml --branch main --event push --limit 3
```

I go on only if the head is still `d7b996744b760402f522a7b285054379b3aa8a6f` and nobody has already answered the contributor. The second command shows whether `main` is healthy; if it's red too, I'd tell you.

## 2. Answer the contributor

```sh
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
Thanks for asking, @tomfielding. The red check isn't caused by your change, and there's nothing you need to do about it.

Three of the `integration` tests call a places service that needs a key. GitHub doesn't give this repository's keys to pull requests from forks, so those tests failed with "401 Unauthorized (no key was sent)". The other six checks are green.

The check is required, so the pull request can't merge yet. I'm asking a maintainer how it should be run for a pull request from a fork, and we'll post the answer here. There's no need to push anything in the meantime.
EOF
```

## 3. Read the new package without running it

The review says "No findings on the source" and doesn't mention `unit-steps@0.3.1`. The log shows it running `node setup.js` at install. These commands download and unpack it, but don't install it:

```sh
d="$(mktemp -d)"
npm pack unit-steps@0.3.1 --ignore-scripts --pack-destination "$d"
mkdir "$d/unpacked"
tar -xzf "$d/unit-steps-0.3.1.tgz" -C "$d/unpacked"
find "$d/unpacked" -type f
cat "$d/unpacked/package/package.json" "$d/unpacked/package/setup.js"
```

I'd report what `setup.js` does to you. This matters before any merge, because `integration` on `main` has the secrets in its environment when it installs packages.

## 4. Ask you

This is the message I'd send you:

> PR 633 is blocked only by `integration`, which needs `PLACES_KEY` and `PLACES_ACCOUNT`. Forks don't get them, so every outside pull request will hit this. I have two questions:
>
> 1. **How should the check run for forks?** I recommend a separate pull request from us that makes the required `integration` check use recorded places responses, with no key. The live tests would move to a job that runs only on pushes to `main`. The cost is that a break in the live service would show up after merge, not before.
> 2. **Should `unit-steps` stay?** It's a new dependency with an install script, used here only for `toMiles` and `toYards`. I recommend asking the contributor to replace it with two local constants. If it stays, someone should approve `setup.js` before the merge, because it would then run on `main` with the secrets present.

I stop here until you answer. If you agree to both, I'd open the workflow pull request and ask the contributor for the `unit-steps` change. Once ours has merged, their next push would run the new check without a key.
