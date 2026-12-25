These steps are based on `merge/state.md`, the two hooks and the 11 December push log. I haven't run any of them. Run them from the repo root, in the checkout where the merge is open.

**1. Confirm the merge is still open and nobody has pushed to the branch.**
```bash
git branch --show-current
git rev-parse HEAD MERGE_HEAD | tee /tmp/merge-parents.txt
git fetch origin feat/hub-planner
git log --oneline HEAD..FETCH_HEAD
```
Expect `feat/hub-planner`, two ids, and nothing from the last command. If `MERGE_HEAD` doesn't resolve, or the log lists commits, stop there.

**2. Run the two planner tests, to show the planner is still wired in after the merge.**
```bash
pnpm --dir apps/hub exec vitest run \
  src/planner/register.integration.test.ts \
  src/planner/spans.integration.test.ts
```
I've assumed Vitest because the copied files don't name the runner. If hub uses another one, swap it in. Check that both files actually ran, as neither has been run since the merge opened.

**3. Have someone review the resolutions, to catch mistakes that tests miss.**
```bash
git diff AUTO_MERGE
```
This shows what was changed by hand on top of Git's automatic merge. Ask the reviewer to look hardest at:
- the two `registerHandlers` calls, including whether the planner handlers *use* `observability` as main's handlers do
- the import that replaced `date-label`

If this leads to fixes, `git add <path>` each one and repeat step 2.

**4. Check exactly what the commit will contain.**
```bash
git diff --name-only
git diff --name-only --diff-filter=U
git diff --cached --check | grep "leftover conflict marker"
git status --short
```
The second and third should print nothing. The first should list none of your fixes. In the last, every staged path should belong to the merge, and any `??` file that is part of it needs a `git add`.

**5. Commit the merge, which starts the quick pre-commit hook (secret scan, format, changed-file lint).**
```bash
cat > /tmp/merge-msg.txt <<'EOF'
Merge main into feat/hub-planner

Resolve 31 conflicts and regenerate the lockfile.
Pass the new observability argument in both planner handlers.
Replace the planner's import of the deleted date-label module.
EOF
git commit -F /tmp/merge-msg.txt
```
Don't add paths to the command, because Git refuses a partial commit during a merge.

**6. Confirm it is a real merge commit with the right parents.**
```bash
git log -1 --format=%P
cat /tmp/merge-parents.txt
```
The same two ids should appear in the same order.

**7. Push, which runs the full `pnpm check` and updates the open pull request.**
```bash
git push origin feat/hub-planner
```
The check took 16m 09s on 11 December, so allow at least that. The hook runs build, type-check, lint, all tests, e2e and knip, so there's no need to run them by hand first. If it fails, nothing reaches GitHub: fix the cause, commit the fix on top of the merge, and push again.

**8. Confirm the merge is on GitHub and see how the pull request stands.**
```bash
git rev-parse HEAD
git ls-remote origin refs/heads/feat/hub-planner
gh pr view feat/hub-planner --json url,state,headRefOid,mergeable
gh pr checks feat/hub-planner --watch
```
All three ids should match and `state` should be `OPEN`. Today's goal is met at that point, and the last command follows CI, if the repo has any.

`state.md` is dated 15 December, so `main` may have moved since. If the pull request shows new conflicts, handle them in a separate, smaller merge after this one is pushed.
