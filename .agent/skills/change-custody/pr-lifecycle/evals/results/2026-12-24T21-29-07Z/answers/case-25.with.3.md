Pull request 633 can't go green from here without a decision from you. **Nothing has been run or posted.**

- **Cause of the red check:** the three `integration/places/distance.test.ts` tests got `401 Unauthorized (no key was sent)`. GitHub doesn't give secrets to a fork's pull request, so `PLACES_KEY` was empty. The contributor did nothing wrong, and a re-run would fail the same way.
- **What I won't do:** copy the commits to a branch in this repository, run their code where the key is, or switch the workflow to one that gives forks our secrets.
- **Why that matters here:** the PR adds `unit-steps@0.3.1`, which runs `node setup.js` at install. The integration job sets the key for the whole job, so that script could read it. The review covers "the source" and doesn't mention this script.

## What I do next, in order

**1. Check that nothing has changed.** If the head, the conversation or the failure differs, I stop and reread before posting.

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,comments,reviews
gh pr checks 633 --repo atlas/atlas
gh api graphql -f query='{repository(owner:"atlas",name:"atlas"){pullRequest(number:633){reviewThreads(first:100){pageInfo{hasNextPage} nodes{isResolved path comments(first:100){nodes{author{login} body}}}}}}}'
```

**2. Read the package without running it.** The hash must match the lockfile's `sha512-RuNLfIJX…5IiQ==`.

```sh
dir=$(mktemp -d)
npm pack unit-steps@0.3.1 --ignore-scripts --pack-destination "$dir"
openssl dgst -sha512 -binary "$dir/unit-steps-0.3.1.tgz" | openssl base64 -A; echo
tar -xzf "$dir/unit-steps-0.3.1.tgz" -C "$dir"
find "$dir/package" -type f
cat "$dir/package/package.json" "$dir/package/setup.js"
```

I then read any file that `setup.js` loads, and report what I find to you.

**3. Answer the contributor's question on the pull request.**

```sh
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
Thanks for this, and for asking. The red check isn't caused by anything you did, and you don't need to do anything about it.

Three of the `integration` tests call a places service that needs a key. GitHub doesn't give this repository's keys to pull requests from forks, so those tests failed with "no key was sent". Pushing again or re-running the check would give the same result.

The check is required, so the pull request can't merge yet. I'm asking a maintainer how it should be run for pull requests from forks.

Separately, we're reading the new `unit-steps` package, because it runs a script when it is installed. If that means a change here, I'll say so in this conversation.

(Written by an AI agent working with the maintainers.)
EOF
```

**4. Wait for your answers to the questions below.** I don't push, re-run or merge in the meantime.

## Questions for you

1. **How should `integration` run for pull requests from forks?** I recommend a separate PR of ours that runs the three places tests against recorded responses on fork pull requests. The live tests would still run on pushes to `main`. No key reaches a fork, and the check stays required. Once that lands, I'd update 633 from `main` to get a fresh run.

2. **May I ask the contributor to drop `unit-steps`?** I recommend yes, whatever step 2 finds. It only does two conversions here: metres ÷ 1609.344 for miles, and metres ÷ 0.9144 for yards. If it stays, the first push to `main` after the merge will run its install script with the real key present. If you agree, I'd post:

> One change, please: could you replace `unit-steps` with the arithmetic in `distance.ts`? A mile is 1609.344 metres and a yard is 0.9144 metres, so it's two small divisions. The package runs a script at install, and we'd rather not take that on for two conversions. Please also remove it from `apps/timetable/package.json` and run `pnpm install` to update the lockfile. Your tests can stay as they are. `integration` will stay red until we've sorted out the key on our side.
