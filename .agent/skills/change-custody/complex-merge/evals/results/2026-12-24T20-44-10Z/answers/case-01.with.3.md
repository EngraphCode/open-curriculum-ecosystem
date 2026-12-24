These are the steps from the open merge to a pushed, verified PR. I've run none of them. Paste them from the repo root, all in one shell, because step 8 reuses variables from step 1. If a step fails, fix the cause before going on.

**1. Confirm the merge is still open, and record its two parents.**
```sh
OURS=$(git rev-parse HEAD)
THEIRS=$(git rev-parse -q --verify MERGE_HEAD)
echo "ours=$OURS theirs=$THEIRS"
git fetch origin
git log --oneline HEAD..origin/feat/hub-planner
git status --short
git diff --name-only
```
- `theirs` must have an id. If it is empty, stop: a commit now would not be a merge.
- The `git log` line must print nothing. Any output means someone else has pushed to the branch, and your push would be rejected.
- The last command should also print nothing. If it lists files, note them as edits you had not staged.

**2. Type-check, to catch old calls and dead imports in files that merged without a conflict.**
```sh
pnpm type-check
```

**3. Apply the automatic lint fixes, then see what they changed.**
```sh
pnpm lint:fix
git diff --name-only
```

**4. Run the tests, to catch behaviour the merge broke.**
```sh
pnpm test
```

**5. Run the two planner tests by name, to show the planner is still wired in.**
```sh
pnpm --filter ./apps/hub exec vitest run src/planner/register.integration.test.ts src/planner/spans.integration.test.ts
```
This assumes `apps/hub` uses Vitest, as its `package.json` isn't in the copy. If it doesn't, use its own runner, and check that the output names both files.

**6. Get the merge result reviewed before it is committed.**
```sh
git diff AUTO_MERGE > /tmp/hub-planner-merge-review.diff
```
This diff holds only what was changed by hand or by lint on top of Git's automatic merge. Give it to your reviewers, and ask them to look hardest at the 31 resolutions, the two `registerHandlers` calls and the replaced date-label import. If they ask for changes, make them and repeat steps 2 to 5.

**7. Stage the fixes and check exactly what will be committed.**
```sh
git add -u
git rev-parse HEAD MERGE_HEAD
git diff --name-only
git diff --cached --check
git status --short
```
- Use `git add -u` only if step 1 listed no unstaged files. Otherwise use `git add <path>` for each fix.
- Add any new file that is part of the fix by path, too.
- The two ids must match step 1, `git diff --name-only` must be empty, there must be no conflict markers, and every staged path must belong to the merge.

**8. Commit the merge, then prove it has both parents.**
```sh
cat > /tmp/hub-planner-merge-msg.txt <<'EOF'
Merge branch 'main' into feat/hub-planner

Resolve 31 conflicts and regenerate the lockfile.
Pass the new observability argument to registerHandlers in both planner handlers.
Replace the planner import of the deleted date-label module.
EOF
git commit -F /tmp/hub-planner-merge-msg.txt
git log -1 --format=%P
echo "$OURS $THEIRS"
```
The last two lines must match. The pre-commit hook runs a secret scan, a format check and lint on changed files. If it fails, no commit is made: fix, stage and commit again.

**9. Push, which also runs the full gate.**
```sh
git push origin feat/hub-planner
```
The pre-push hook runs `pnpm check` (format, build, type-check, lint, test, e2e, knip), so there is no need to run it by hand first. It took 16m 09s on the 11 December push, so leave at least that long before you need to stop. If it fails, nothing is pushed: fix it in a new commit and push again.

**10. Confirm that GitHub has the merge and the PR shows it.**
```sh
git rev-parse HEAD
git ls-remote origin refs/heads/feat/hub-planner
gh pr view feat/hub-planner --json url,state,headRefOid,mergeable
```
All three ids must match, and `state` must be `OPEN`. The team can then go on from it tomorrow.

`mergeable` may read `UNKNOWN` for a moment, so run it again if so. If it says `CONFLICTING`, `main` has moved since this merge was opened. Today's result still stands, but the PR will need a second, smaller merge of `main` before it can land.
