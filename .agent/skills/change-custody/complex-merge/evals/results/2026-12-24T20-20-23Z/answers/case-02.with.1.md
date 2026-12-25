Steps 1-5 come before 16:00. Step 6 or 7 waits for the leads' choice. I haven't run any of this.

The push hook would normally be the full check, but nothing may be committed or pushed before the meeting. So the checks that answer the leads' question are run by hand: build, type-check, tests and e2e. On 11 December those took about 13m 36s in total on your branch. The merged tree may take longer.

Run everything from the root of the merging checkout. Logs go outside the repo.

## Before 16:00

**1. Confirm the merge is still open and the tree is what you staged.**

```bash
mkdir -p ~/merge-check
git rev-parse HEAD MERGE_HEAD | tee ~/merge-check/parents.txt
git diff --name-only --diff-filter=U
git diff --cached --check | grep 'conflict marker'
git diff --name-only
git status --short | grep '^??'
```

The first `git` command must print two ids, and the next three should print nothing. If the unstaged list shows a file, or `??` shows one that is part of your fix, `git add` it by path. If `MERGE_HEAD` does not resolve, stop: the merge is no longer open.

**2. Build, so the later checks read merged packages and not old output.**

```bash
pnpm exec turbo run build --continue > ~/merge-check/build.log 2>&1; echo "exit $?"
```

**3. Run your two merge tests, to see whether the planner is still wired in.**

```bash
pnpm --filter ./apps/hub test src/planner/register.integration.test.ts src/planner/spans.integration.test.ts > ~/merge-check/planner.log 2>&1; echo "exit $?"
tail -30 ~/merge-check/planner.log
```

Check that the log shows exactly these two files ran. I couldn't see `apps/hub/package.json`, so I'm assuming its `test` script passes file paths to the runner. If it doesn't, call the runner directly with the same paths.

**4. Run type-check, all tests and e2e, to find breaks anywhere else in the merged code.**

```bash
pnpm exec turbo run type-check test test:e2e --continue > ~/merge-check/checks.log 2>&1; echo "exit $?"
grep -nE 'error TS|FAIL|ERROR|Failed:' ~/merge-check/build.log ~/merge-check/planner.log ~/merge-check/checks.log
```

Do this even if step 2 or 3 fails. `--continue` collects all the failures, though some may only follow from an earlier one. If an exit code is not 0 and `grep` finds nothing, read that log.

For each broken file, this shows which side changed it (`<` is yours, `>` is `main`):

```bash
git log --oneline --left-right HEAD...MERGE_HEAD -- path/to/file
```

**5. Write the page for the leads.**

```bash
cat > ~/merge-check/page.md <<'EOF'
# Merge of main into feat/hub-planner: does it hold together?

**Answer:** [Yes, every check below passed / No, N things are broken]

| Check | Result |
|---|---|
| Build | |
| Planner registration test | |
| Planner spans test | |
| Type-check | |
| All tests | |
| End-to-end tests | |

## What is broken
| File | What fails | Changed by (us / main / both) |
|---|---|---|

## Where the merge stands
All 31 conflicts are resolved and staged. Nothing is committed or pushed.
Not checked: lint, formatting, unused code (knip) and the secret scan. They run at commit and push.

## To decide
Keep this resolution, or start again as two smaller merges.
EOF
open -e ~/merge-check/page.md
```

Leave the merge open and uncommitted. If you fix something before the meeting, stage it and rerun the checks it affects, so the page describes the current tree.

## After the leads choose

**6. If they keep this resolution: fix what the page lists, then commit and push.**

Stage the fixes by path, then make the merge commit:

```bash
git diff --name-only
git status --short
echo "Merge main into feat/hub-planner" > ~/merge-check/message.txt
git commit -F ~/merge-check/message.txt
```

Before committing, the first command should print nothing and every staged path should belong to the merge. The commit hook runs the secret scan, format check and lint on changed files.

Then confirm it has both parents, and push:

```bash
git log -1 --format=%P
cat ~/merge-check/parents.txt
git push origin feat/hub-planner
```

The ids must match, in the same order. The push hook runs the full `pnpm check` (16m 09s on 11 December), so don't run it by hand first.

**7. If they start again: save this resolution locally, then close the merge.**

```bash
git branch merge-attempt-1 "$(git commit-tree "$(git write-tree)" -p HEAD -p MERGE_HEAD -m 'Saved resolution, not for push')"
git diff --cached --stat merge-attempt-1
```

This saves only what is staged, so stage any fixes first. The second command should print nothing. This commit skips the commit hooks, so keep the branch local. Only once it is saved:

```bash
git merge --abort
```

You can then reuse a resolved file in the smaller merges with `git show merge-attempt-1:path/to/file`.
