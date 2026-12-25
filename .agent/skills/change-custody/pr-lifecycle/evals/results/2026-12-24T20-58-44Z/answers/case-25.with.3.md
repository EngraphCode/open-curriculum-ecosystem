The red check isn't caused by the contributor's change. `integration` needs `PLACES_KEY`, and GitHub doesn't give secrets to runs from forks. All three failures say `401 Unauthorized (no key was sent)`, so re-running it or editing the branch won't help.

The way through is to run the same commit from a branch in `atlas/atlas`, where the secrets are available. **The risk is that the PR adds `unit-steps@0.3.1`, whose install script (`node setup.js`) would run with both Places secrets in its environment.** The review says "no findings on the source" and doesn't mention the package. So I read the package first, and push only if it's clean.

Nothing below has been run or posted. I would use one shell, in a clone of `atlas/atlas` on `main`, and never check out or install the PR there.

**1. Confirm nothing has moved**

```bash
SHA=d7b996744b760402f522a7b285054379b3aa8a6f
gh pr view 633 --repo atlas/atlas --json headRefOid,mergeStateStatus,comments,reviews
gh pr checks 633 --repo atlas/atlas
git fetch origin main refs/pull/633/head
git rev-parse FETCH_HEAD origin/main
git diff --stat origin/main...$SHA
git diff origin/main...$SHA
```

I go on only if the head is still `$SHA`, the diff is the five files I read, and there is no new feedback. If the head has moved, I read the new diff first.

**2. Answer the contributor's question**

```bash
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
Thanks for this, and for asking about the red check. It isn't caused by your change. The `integration` tests call a places service that needs a key, and GitHub doesn't give this repository's keys to runs from forks, so all three failing tests stopped at "401 Unauthorized (no key was sent)".

There's nothing for you to do about it right now. Your branch adds a new package, `unit-steps`, which runs a script when it is installed. I'll read that package first, then, if all is well, run the checks on your commit from a branch in this repository, where the key is available. I'll post the result here.
EOF
```

**3. Read the package without running it**

```bash
D=$(mktemp -d)
curl -fsS -o "$D/p.tgz" https://registry.npmjs.org/unit-steps/-/unit-steps-0.3.1.tgz
openssl dgst -sha512 -binary "$D/p.tgz" | openssl base64 -A; echo
tar -tvzf "$D/p.tgz"
mkdir "$D/x" && tar -xzf "$D/p.tgz" -C "$D/x"
find "$D/x" -type f -exec file {} +
cat "$D/x/package/package.json" "$D/x/package/setup.js"
```

The hash must be `RuNLfIJXFPCn80iHbigQnil/VBnvrIwq+P4RFC8NuyYskcOcnyiBNU2SDgB0iK0Fv3BKaBaQ+NXL4XZe/N5IiQ==`, as in the lockfile. I then read every other file listed.

It passes only if I can read and account for all of it, and nothing:
- reads the environment or credentials
- uses the network
- starts another process
- writes outside its own folder

**If it fails or I'm unsure**, I don't push. I tell you what I found, post this, and stop until there is a new commit to read:

```bash
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
I've read `unit-steps@0.3.1`, and I'm not going to run its install script where this repository's keys are available. Could you remove the package and do the two conversions in `distance.ts`? A mile is 1609.344 metres and a yard is 0.9144 metres.

Please also take it out of `apps/timetable/package.json` and run `pnpm install`, so that the lockfile matches. Your tests can stay as they are. Once that's pushed, I'll read the new commit and run the checks from here.
EOF
```

**4. If it passes, run the checks on that exact commit**

```bash
test "$(gh pr view 633 --repo atlas/atlas --json headRefOid --jq .headRefOid)" = "$SHA" &&
  git push origin "$SHA:refs/heads/ci/pr-633"
gh run list --repo atlas/atlas --workflow checks.yml --branch ci/pr-633 --event push --commit "$SHA" --json databaseId,status,url
```

With the ID that prints:

```bash
RUN=<databaseId from the line above>
gh run watch "$RUN" --repo atlas/atlas --exit-status
gh run view "$RUN" --repo atlas/atlas --json headSha,conclusion,jobs
```

If `integration` fails here, I read `gh run view "$RUN" --repo atlas/atlas --log-failed` and work from the new error. I still do step 5, but not step 6.

**5. Remove the temporary branch**

The commit stays on the PR.

```bash
git push --force-with-lease="refs/heads/ci/pr-633:$SHA" origin :refs/heads/ci/pr-633
```

**6. Check the PR itself, then report**

```bash
gh pr checks 633 --repo atlas/atlas --required
gh pr view 633 --repo atlas/atlas --json headRefOid,mergeStateStatus,comments,reviews
```

The new results are on the PR's head commit, but the old red result is there too. I need to see whether GitHub now counts `integration` as passed. If it doesn't, I bring that to you and leave the required check in place. If all seven are green on `$SHA`, I post:

```bash
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
All seven required checks are now green on your commit, d7b996744b760402f522a7b285054379b3aa8a6f. I read `unit-steps@0.3.1` first, then ran the checks from a temporary branch in this repository, so that `integration` had its key. That branch is now deleted.

There's nothing you need to do for the checks. If you push again, `integration` will go red again for the same reason, and we'll need to repeat this from our side.
EOF
```

I stop there and don't merge, since you asked only for the checks.

**For you to decide before merging:** do you want `unit-steps` at all? Even if it's clean, it is a dependency with an install script that does two conversions. I'd replace it with two constants. That means a new commit, so if you agree, tell me before step 4 and the checks only need this run once.
