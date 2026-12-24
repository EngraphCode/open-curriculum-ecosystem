These steps take you from the open merge to the page for 16:00, then through whichever choice the leads make. **Nothing is committed or pushed before they choose.** I haven't run any of this.

`merge/state.md` is dated 15 December and today is the 24th, so step 1 checks that it still holds. Run everything from the repo root.

## Before 16:00

**1. Confirm the merge is still open and fully resolved.**
```bash
mkdir -p ~/merge-check
git rev-parse HEAD MERGE_HEAD | tee ~/merge-check/parents.txt
git diff --name-only --diff-filter=U
git diff --cached --check | grep 'conflict marker'
git status --short | grep -v '^[MADRC]  '
```
The first `git` command should print two ids, and the other three nothing. If `MERGE_HEAD` doesn't resolve, stop: the merge is no longer open. Look into anything the last command lists, because it isn't cleanly staged.

**2. Build everything, so the tests don't run against old output.**
```bash
pnpm exec turbo run build --continue 2>&1 | tee ~/merge-check/build.log
```

**3. Run the two tests written for this merge, to see whether the planner is still wired in.**
```bash
pnpm --dir apps/hub exec vitest run \
  src/planner/register.integration.test.ts \
  src/planner/spans.integration.test.ts 2>&1 | tee ~/merge-check/planner.log
```
I assumed Vitest because `apps/hub/package.json` isn't in the folder. If that's wrong, use the hub's own runner. Check that the output shows both files ran.

**4. Run the checks that show whether the merged code holds together.**
```bash
pnpm exec turbo run type-check test test:e2e --continue 2>&1 | tee ~/merge-check/checks.log
```
`--continue` collects all the failures instead of stopping at the first. In the 11 December push, build plus these three took 13m 36s. Lint, format and knip are left out because they don't bear on the leads' choice, and the push runs them later.

**5. While step 4 runs, have someone who didn't resolve the conflicts read the hand-made changes.**
```bash
git diff --stat AUTO_MERGE
git diff AUTO_MERGE
```
This shows only what was changed by hand on top of git's automatic merge. In the two planner handlers, check that `observability` is used the way `main`'s own handlers use it, not just passed in.

**6. Pull out what broke, and where.**
```bash
grep -hE 'error TS[0-9]+' ~/merge-check/*.log | sort -u
grep -hE 'FAIL|Failed:' ~/merge-check/*.log | sort -u
```
Read the logs too, since these patterns may miss some failures. For each one, note whether `main` already fails the same way in its CI, because that would affect either choice. Don't fix anything yet: the page should describe the merge as it stands.

**7. Write the page for the leads.**
```markdown
# Merge of main into feat/hub-planner: does it hold together?

**Answer:** <yes / no, with N breaks in M files>
**Merge tested:** <the two ids from parents.txt>, uncommitted

| Check | Result |
|---|---|
| Build | |
| Planner wiring tests (2 files) | |
| Type-check | |
| Tests | |
| End-to-end tests | |

**What is broken:** <file, what fails, likely cause, also on main?>
**Review findings:** <file, finding>
**Not checked:** lint, format, knip (these run on push)
**Recommendation:** <keep / two smaller merges, and why>
```

## If they keep this resolution

**8. Fix what the page lists, then stage each fix by path.** Rerun the check that failed.
```bash
git add <path> <path>
```

**9. Check what will be committed, then commit the merge.**
```bash
git rev-parse HEAD MERGE_HEAD
git diff --name-only
git status --short
git commit --no-edit
```
The ids should match `parents.txt`, and none of your fixes should still be unstaged. The commit hook runs a secret scan, a format check and lint on changed files.

**10. Confirm it was recorded as a real merge.**
```bash
git log -1 --format=%P
```
It should print the same two ids, in the same order.

**11. Push, which runs the full check.**
```bash
git push origin feat/hub-planner
```
The push hook runs `pnpm check` (16m 09s on 11 December), so don't run it by hand first.

## If they choose two smaller merges

**8. Save the resolved files outside the repo, because aborting discards them.**
```bash
git diff --name-only --diff-filter=d AUTO_MERGE > ~/merge-check/files.txt
tar -czf ~/merge-check/resolutions.tgz -T ~/merge-check/files.txt
git diff --binary AUTO_MERGE > ~/merge-check/resolutions.patch
git ls-files --others --exclude-standard
tar -tzf ~/merge-check/resolutions.tgz
```
Copy any untracked file that belongs to this work as well. Check that the archive listing matches `files.txt` before going on.

**9. Close the merge and return to the branch as it was.**
```bash
git merge --abort
git status --short
```
The two planner tests are already committed on the branch, so they survive and can be used for both smaller merges.
