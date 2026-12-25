The checks have to be run by hand today. Normally the pre-push hook runs `pnpm check`, but nothing gets pushed before 16:00, so otherwise the leads would be choosing without a full check of the merged code.

I haven't run any of this. Paste from the root of the merge checkout, in one terminal. On the 11 December push the full check took 16 minutes, so start early enough to leave time to chase failures.

## Before 16:00

**1. Confirm the merge is open and record exactly what you're testing.**

```sh
mkdir -p ~/merge-check
git rev-parse HEAD MERGE_HEAD | tee ~/merge-check/parents.txt
git diff --name-only
git status --short
git diff --cached --check
git write-tree | tee ~/merge-check/tree-before.txt
```

- You should get two commit ids, and `git diff --name-only` should print nothing.
- Stop if `MERGE_HEAD` doesn't resolve.
- If a file is listed as unstaged, or a fix shows as `??`, stage it by path and repeat this step.
- `--check` also reports whitespace. Only leftover conflict markers matter here.

**2. See how far `main` has moved since the merge was opened.** This only downloads. The leads should know the number, but don't merge the new commits in today.

```sh
git fetch origin main
git rev-list --count MERGE_HEAD..origin/main | tee ~/merge-check/main-moved-by.txt
```

**3. Confirm the regenerated lockfile matches the merged `package.json` files.**

```sh
pnpm install --frozen-lockfile > ~/merge-check/install.log 2>&1; echo "install exit $?" | tee ~/merge-check/results.txt
```

**4. Type-check every package**, the quickest way to find old call signatures and imports of deleted files.

```sh
pnpm turbo run type-check --continue > ~/merge-check/type-check.log 2>&1; echo "type-check exit $?" | tee -a ~/merge-check/results.txt
```

**5. Run the two tests written for this merge**, to show whether the planner is still registered and still produces its spans. The build comes first in case they need built packages.

```sh
pnpm turbo run build --continue > ~/merge-check/build.log 2>&1; echo "build exit $?" | tee -a ~/merge-check/results.txt
pnpm --filter ./apps/hub test register.integration spans.integration > ~/merge-check/planner-tests.log 2>&1; echo "planner tests exit $?" | tee -a ~/merge-check/results.txt
cat ~/merge-check/planner-tests.log
```

Check that the log names both files as run. I couldn't see `apps/hub/package.json`, so the name filter assumes a Vitest- or Jest-style runner.

**6. Run everything in `pnpm check`, without stopping at the first failure**, so you get the full list of what is broken. Run it even if step 4 or 5 failed.

```sh
pnpm format-check > ~/merge-check/format.log 2>&1; echo "format exit $?" | tee -a ~/merge-check/results.txt
pnpm turbo run build type-check lint test test:e2e --continue > ~/merge-check/full.log 2>&1; echo "full exit $?" | tee -a ~/merge-check/results.txt
pnpm knip > ~/merge-check/knip.log 2>&1; echo "knip exit $?" | tee -a ~/merge-check/results.txt
```

The copied `package.json` has no `format-check` script. If the real one lacks it too, that failure is a missing script, not a formatting problem.

**7. Pull out the failures and confirm the checks didn't change the merge.**

```sh
cat ~/merge-check/results.txt
grep -nE "error TS|FAIL|ERROR|✖|Failed:" ~/merge-check/*.log
git diff --name-only
git write-tree | diff ~/merge-check/tree-before.txt - && echo "same tree"
```

Don't fix failures before the meeting: the page reports on this resolution as it stands. If you do fix one, stage it and repeat from step 1.

**8. Only if something failed: see whether `main` fails the same way**, so the page doesn't blame the merge for an existing fault. Replace `<task>` and `<package-dir>` with the failing ones.

```sh
git worktree add --detach ../planner-main-check MERGE_HEAD
(cd ../planner-main-check && pnpm install --frozen-lockfile && pnpm turbo run <task> --filter=./<package-dir>) > ~/merge-check/main-baseline.log 2>&1; echo "main baseline exit $?"
```

Your own branch's baseline is the 11 December push, which passed in full.

**9. Have someone other than the resolver read the hand-made changes**, to catch wrong choices that still pass the tests.

```sh
git diff --stat AUTO_MERGE
git diff AUTO_MERGE -- . ':!pnpm-lock.yaml'
```

This shows only what was changed by hand on top of Git's automatic merge. Ask them to check that neither side's behaviour was dropped, and that both planner handlers use `observability` the way `main`'s handlers do.

**10. Write the page for the leads.**

```sh
cat > ~/merge-check/page.md <<'EOF'
# Does the merge of main into feat/hub-planner hold together?

**Answer:** <yes / no / yes except for ...>

**Tested:** tree <tree-before.txt>, parents <parents.txt>. Uncommitted, not pushed.
main has moved <n> commits since; those are not included.

| Check | Result |
|---|---|
| Lockfile install | |
| Type-check | |
| Build | |
| Planner registration test | |
| Planner spans test | |
| Lint | |
| All tests | |
| End-to-end tests | |
| Format | |
| Knip (unused code) | |

## What is broken
| File | What fails | Caused by the merge, or already on main? | Size of fix |
|---|---|---|---|

## What the reviewer found

## Not checked
EOF
open -e ~/merge-check/page.md
```

**Stop here until the leads choose. Don't commit or push.**

## After they choose

**11a. If they keep this resolution:** fix and stage anything on the page, repeat steps 1 and 3–7 until green, then commit and check that the commit has both parents.

```sh
git commit --no-edit
git log -1 --format=%P
cat ~/merge-check/parents.txt
```

The same two ids should appear in the same order. Then push, which runs the full check again through the hook:

```sh
git push origin feat/hub-planner
```

**11b. If they start again as two merges:** save this resolution on a local branch, then close the merge. Aborting without saving would lose the 31 resolutions.

```sh
git branch merge-attempt-1 "$(git commit-tree "$(git write-tree)" -p HEAD -p MERGE_HEAD -m 'Saved first merge attempt')"
git diff --cached --stat merge-attempt-1
```

The second command should print nothing, which means everything staged is saved. Only then:

```sh
git merge --abort
```

**12. If you did step 8, remove the extra checkout.**

```sh
git worktree remove ../planner-main-check
```
