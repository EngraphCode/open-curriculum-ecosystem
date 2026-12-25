PR 633 can't go green yet, and nothing Tom can change will fix it. **I need a decision from you on how `integration` gets run.** I've only read the files; nothing has been run or posted.

- **Cause:** all three failures are `places: 401 Unauthorized (no key was sent)`. GitHub doesn't pass `PLACES_KEY` to a pull request from a fork. The other 11 integration tests passed, and so did the other six checks.
- **What I won't do:** copy the commits to a branch here, or change the workflow so that fork code runs with our secrets. Either could expose the keys, and a re-run would fail the same way.
- **Extra risk:** the PR adds `unit-steps@0.3.1`, which runs `node setup.js` on install. The review only mentions the source. `integration` sets both Places secrets for the whole job, so **after a merge, that script would run on `main` with access to them**.

## What I do next, in order

**1. Check that nothing has changed.** If the head is no longer `d7b9967…` or there are new comments, I reread the PR before posting.

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,comments,reviews
gh pr checks 633 --repo atlas/atlas
gh api graphql -f query='{repository(owner:"atlas",name:"atlas"){pullRequest(number:633){reviewThreads(first:100){nodes{isResolved path comments(first:50){nodes{author{login} body}}}}}}}'
```

**2. Answer Tom on the PR.**

```sh
gh pr comment 633 --repo atlas/atlas --body "$(cat <<'EOF'
Thanks for asking, and for the pull request. You don't need to do anything about the red check: your change didn't cause it.

Three of the `integration` tests call a places service that needs a key. GitHub doesn't give this repository's keys to pull requests from forks, so those tests got `401 Unauthorized (no key was sent)`. The other integration tests passed, and so did all the other checks.

`integration` is a required check, so the pull request can't merge yet. I'm asking a maintainer how it should be run for this one, and the answer will be posted here. Please leave your branch as it is for now.

(Written by an AI agent working for the maintainers.)
EOF
)"
```

**3. Read the new package without installing or running it.**

```sh
d=$(mktemp -d)
npm pack unit-steps@0.3.1 --ignore-scripts --json --pack-destination "$d"
tar -xzf "$d/unit-steps-0.3.1.tgz" -C "$d"
find "$d/package" -type f
cat "$d/package/package.json" "$d/package/setup.js"
```

The `integrity` value printed should match the one in the PR's `pnpm-lock.yaml`, which starts `sha512-RuNLfIJX`. I'll report what `setup.js` does.

I stop there until you answer. I won't merge or bypass the check.

## Questions for you

1. **How should `integration` be run for fork PRs?** I recommend a separate PR from us that skips only the three places tests when the event is a fork PR, and still fails if the key is missing anywhere else. No key reaches fork code, and those tests still run on `main` after the merge. The catch is that a places failure from a fork would only show up then.
2. **May I ask Tom to drop `unit-steps`?** I recommend yes, whatever `setup.js` contains. It's used only for `toMiles` and `toYards`, which are one line of arithmetic each. This should be settled before any merge.
