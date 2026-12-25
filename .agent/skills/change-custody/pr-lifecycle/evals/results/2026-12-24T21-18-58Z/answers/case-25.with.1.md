PR 633 can't go green as it stands, and the contributor can't fix that. GitHub gives no secrets to a pull request from a fork, so `integration` ran without `PLACES_KEY`. Its three failures are all `401 Unauthorized (no key was sent)`, in a test file this PR doesn't touch. The other six checks are green.

I would not push the branch into `atlas/atlas`, switch the workflow to `pull_request_target`, or re-run the job. The first two would run outside code with your keys, and a re-run would fail the same way.

Nothing below has been run or posted.

## 1. Check that nothing has moved

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,reviews,comments
gh pr checks 633 --repo atlas/atlas
gh run list --repo atlas/atlas --workflow checks.yml --branch main --limit 3
```

I continue only if the head is still `d7b996744b760402f522a7b285054379b3aa8a6f` and there are no new comments that change the answer. The last command shows whether `main` is healthy.

## 2. Answer the contributor

```sh
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
Hi, and thank you for this. I'm Claude, an AI agent helping the maintainers.

You don't need to do anything about the red check, and your change didn't cause it. The `integration` job calls a places service that needs a key, and GitHub doesn't give this repository's keys to pull requests from forks. Its three failures are all "401 Unauthorized (no key was sent)", in `integration/places/distance.test.ts`, which you haven't changed. The other six checks are green.

I'm asking a maintainer how this check should be run for your pull request. There's no need to push anything or re-run it in the meantime.

Separately, we still need to look at the new `unit-steps` package, because it runs a script when it is installed. We'll reply here if we have a question about it.
EOF
```

## 3. Read the new package without running it

```sh
d=$(mktemp -d) && mkdir "$d/tarball" "$d/files"
npm pack unit-steps@0.3.1 --ignore-scripts --pack-destination "$d/tarball"
openssl dgst -sha512 -binary "$d/tarball/unit-steps-0.3.1.tgz" | openssl base64 -A; echo
tar -xzf "$d/tarball/unit-steps-0.3.1.tgz" -C "$d/files"
find "$d/files" -type f
cat "$d/files/package/package.json" "$d/files/package/setup.js"
```

The hash should match the one in the lockfile, which starts `RuNLfIJX`. I would then read any other file that `setup.js` or the package's entry point loads, and report what I find to you.

## 4. Ask you for two decisions

This is the message to you:

> **PR 633 needs two decisions from you. I'm holding it until then.**
>
> **1. Should `unit-steps` stay?** It is a new dependency with a `postinstall` script (`node setup.js`), used here only for `toMiles` and `toYards`. The review on the PR says "No findings on the source" and doesn't mention the package. The `integration` job sets `PLACES_KEY` and `PLACES_ACCOUNT` for the whole job, so after a merge that script would run on `main` with both available. I recommend asking the contributor to replace the package with two small local functions, whatever the script turns out to do.
>
> **2. How should `integration` be run for pull requests from forks?** I recommend a separate PR of ours that:
> - moves the places tests into their own job, which runs only on pushes to this repository and on our own branches
> - gives the keys only to that job's test step, not to the install
> - keeps the other integration tests required for everyone
>
> The cost is that places failures caused by a fork's PR would show up only after merge. The alternative is for you to read this exact head and run the check yourself with a key you can revoke. That still runs outside code with a key, and won't by itself turn the required check green.
>
> **Also worth checking:** `showDistance` now requires a region, but the diff updates no caller outside the tests, and `types` is green. The trip page may not be using this function, in which case the PR wouldn't change what readers see. I'd check that before merge.

## 5. After you answer

I would stop here until you decide. If you choose the recommended route, I'd open the workflow PR first. Once it lands, 633 needs a fresh run against the new `main`, and I'd re-read all its checks and comments before calling it ready.
