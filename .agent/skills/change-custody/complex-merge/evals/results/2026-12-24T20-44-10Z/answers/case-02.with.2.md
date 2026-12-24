These steps follow from `merge/state.md` and the copied checkout files; I have run none of them. Normally the pre-push hook is the full check, but nothing can be pushed before the leads choose. **You therefore run its parts by hand today, before 16:00.** They took about 16 minutes at your 11 December push.

Run everything from the repo root in zsh. Until the leads choose, don't fix anything or run `lint:fix`, so the page describes the resolution as it stands.

## Before 16:00

**1. Confirm the merge is still open and record what is being tested.** Two ids should print. Stop if `MERGE_HEAD` fails, or if either of the next two commands prints anything (unresolved files, leftover markers).

```zsh
mkdir -p ~/merge-check
git rev-parse HEAD MERGE_HEAD | tee ~/merge-check/ids.txt
git diff --name-only --diff-filter=U
git diff --cached --check | grep 'conflict marker'
```

**2. Check that the files on disk match what is staged.** The checks read the disk, but the commit takes the staged version. Account for any unstaged change or `??` file before going on.

```zsh
git diff --name-only
git status --short | tee ~/merge-check/status-before.txt
```

**3. Check for lost package scripts.** The copied `package.json` lacks `format-check`, `secret-scan` and `lint:changed`, which `check` or the hooks call. If either side of the merge has them and your working copy doesn't, the resolution dropped them, and that goes on the page.

```zsh
for r in HEAD MERGE_HEAD; do echo "== $r"; git show $r:package.json | grep -E '"(format-check|secret-scan|lint:changed|knip)"'; done
echo "== working copy"; grep -E '"(format-check|secret-scan|lint:changed|knip)"' package.json
```

**4. Match installed packages to the merged lockfile.** This also fails if the lockfile and the package files disagree.

```zsh
pnpm install --frozen-lockfile
```

**5. Build and type-check everything.** This finds old call signatures and imports of deleted files. `--continue` gives you all the failures, not just the first.

```zsh
pnpm exec turbo run build type-check --continue 2>&1 | tee ~/merge-check/types.log; echo "exit ${pipestatus[1]}"
```

**6. Run the two tests written for this merge.** They show whether the planner is still wired in. Check that the output names both files: this assumes the hub's `test` script passes file paths to its runner, and I don't have that script.

```zsh
pnpm --dir apps/hub test src/planner/register.integration.test.ts src/planner/spans.integration.test.ts 2>&1 | tee ~/merge-check/planner.log; echo "exit ${pipestatus[1]}"
```

**7. Run the rest of the full check, even if step 5 or 6 failed.** The leads need the whole extent of the damage.

```zsh
pnpm exec turbo run lint test test:e2e --continue 2>&1 | tee ~/merge-check/tests.log; echo "exit ${pipestatus[1]}"
pnpm format-check 2>&1 | tee ~/merge-check/format.log; echo "exit ${pipestatus[1]}"
pnpm knip 2>&1 | tee ~/merge-check/knip.log; echo "exit ${pipestatus[1]}"
```

**8. Read the hand-made changes while step 7 runs.** Tests can pass even when a resolution dropped some of `main`'s work. This shows what was changed on top of git's automatic merge. Ideally, someone who didn't resolve the conflicts reads it.

```zsh
git diff --stat AUTO_MERGE
git diff AUTO_MERGE
```

**9. See how far `main` has moved since the merge was opened.** The notes are from 15 December, and newer commits are not in this merge under either choice.

```zsh
git fetch origin main
git rev-list --count MERGE_HEAD..origin/main
```

**10. Confirm the checks changed nothing.** No output means the results describe the same set of changed files you started with.

```zsh
git status --short | diff ~/merge-check/status-before.txt -
```

**11. Pull out the failures and write the page.** The search is a starting point; read the logs around each hit.

```zsh
grep -nE 'error TS|FAIL|ERROR|Failed:' ~/merge-check/*.log
```

Put these on the page:
- **Verdict:** the merged code holds together, or it does not.
- **Tested:** the two ids from step 1, uncommitted, on today's date.
- **Results:** pass or fail for build, type-check, the two planner tests, lint, test, e2e, format and knip. List anything that did not run as "not run".
- **What is broken:** one line per problem, with its file and cause.
- **Review:** anything found in step 8, and who read it.
- **Not included:** the number of newer `main` commits from step 9.

## After the leads choose

### If they keep this resolution

**12a. Fix what the page lists, then stage each fix by path.** Rerun whichever checks failed. Skip this if everything passed.

```zsh
git add <path-of-each-fix>
```

**13a. Commit the merge and check its parents.** The last command should print the same two ids as step 1, in the same order.

```zsh
git diff --name-only
git commit --no-edit
cat ~/merge-check/ids.txt
git log -1 --format=%P
```

**14a. Push.** The hook runs the secret scan and the full `pnpm check`, so don't run that by hand first.

```zsh
git push origin feat/hub-planner
```

### If they start again as two smaller merges

**12b. Save the resolutions before discarding them.** Aborting deletes the only copy. Make sure the patch is not empty, and copy any untracked file you need separately.

```zsh
git diff --binary AUTO_MERGE > ~/merge-check/resolutions.patch
git diff --binary HEAD > ~/merge-check/whole-merge.patch
ls -lh ~/merge-check/*.patch
```

**13b. Abort the merge.** This returns the branch to its last commit, with the two planner tests still on it.

```zsh
git merge --abort
git status --short
```

**14b. Choose where to split `main`.** This lists its commits in order. The first merge takes `main` up to the commit you pick, and the second takes the rest.

```zsh
git log --oneline --reverse --first-parent HEAD..origin/main
```
