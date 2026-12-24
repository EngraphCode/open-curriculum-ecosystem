The merge stays open, uncommitted and unpushed until the leads choose, so the hooks won't run and you need to run the deciding checks by hand. Run everything from the repo root. Nothing here has been run.

## Before 16:00

**1. Confirm the merge is still as `state.md` left it.** That note is from 15 December.

```bash
mkdir -p ~/merge-check
git rev-parse HEAD MERGE_HEAD | tee ~/merge-check/parents.txt
git diff --name-only
git ls-files --others --exclude-standard
git diff --cached --check | grep 'conflict marker'
```

Expect two ids, then nothing. Any file listed is unstaged or untracked, so work out whether it belongs to the merge. If `MERGE_HEAD` doesn't resolve, stop: the merge is no longer open.

**2. Run the two planner tests,** to show whether the planner is still wired in.

```bash
pnpm --filter ./apps/hub exec vitest run \
  src/planner/register.integration.test.ts \
  src/planner/spans.integration.test.ts 2>&1 | tee ~/merge-check/planner.txt
```

I assumed Vitest; the copied files don't name the runner. If either test fails, record it and carry on.

**3. Build, type-check and test the merged code,** to find breaks in files that merged without a conflict.

```bash
pnpm exec turbo run build type-check test test:e2e --continue 2>&1 | tee ~/merge-check/checks.txt
```

`--continue` collects all the failures instead of stopping at the first. These four took 13m 36s in the 11 December push, before the merge, so start by about 15:00. I left out format, lint and knip because they don't decide whether the code holds together.

**4. Have the hand-made changes reviewed while step 3 runs,** to catch a side's change that was dropped without failing a test.

```bash
git diff AUTO_MERGE > ~/merge-check/by-hand.diff
git diff --name-only AUTO_MERGE | tee ~/merge-check/by-hand-files.txt
```

Give the reviewers the diff. It holds your conflict resolutions and your repairs to files that merged cleanly.

**5. Pull out the failures and their files,** as the evidence for the page.

```bash
grep -nE 'error TS[0-9]+|FAIL|ERROR|Failed:' ~/merge-check/planner.txt ~/merge-check/checks.txt
```

A failing file that is also in `by-hand-files.txt` points to a resolution. One that isn't points to a clean merge that broke, though the cause can be in another file. Don't fix anything yet.

**6. Write the page for the leads,** so they can choose at 16:00.

```bash
cat > ~/merge-check/page.md <<'EOF'
# Does the merge of main into feat/hub-planner hold together?

**Answer:** <yes / no, in one sentence>

| What is broken | Files | Resolution or clean merge | Size of fix |
|---|---|---|---|
| | | | |

**Checked:** two planner tests <result>; build <result>; type-check <result>; tests <result>; e2e <result>; review of hand-made changes <result>.
**Not checked:** format, lint, knip.
**State:** merge open, nothing committed or pushed.
EOF
${EDITOR:-vi} ~/merge-check/page.md
```

## After they choose

### If they keep this resolution

**7. Fix what the page lists and stage it by path,** then rerun only the check that failed.

```bash
git add <each fixed file>
```

**8. Commit the merge,** which runs the secret scan, format check and changed-file lint.

```bash
git diff --name-only
git commit --no-edit
```

The first command should list none of your fixes.

**9. Confirm it is a real merge commit,** with both parents recorded.

```bash
git log -1 --format=%P
cat ~/merge-check/parents.txt
```

The same two ids should appear in the same order.

**10. Push.** The hook runs the full `pnpm check`, so don't run it first. It took 16m 09s last time.

```bash
git push origin feat/hub-planner
```

### If they start again as two smaller merges

**7. Save this resolution on a local branch,** because the abort discards it. Stage any unstaged work you want kept first.

```bash
git branch hub-planner-merge-attempt \
  "$(git commit-tree "$(git write-tree)" -p HEAD -p MERGE_HEAD -m 'Saved: single-merge attempt')"
git diff --cached --stat hub-planner-merge-attempt
```

The second command should print nothing, which means the saved copy is complete.

**8. Close the open merge,** which returns the branch to its state before the merge.

```bash
git merge --abort
git status --short
```

You can then reuse a resolution in the smaller merges with `git checkout hub-planner-merge-attempt -- <path>`.
