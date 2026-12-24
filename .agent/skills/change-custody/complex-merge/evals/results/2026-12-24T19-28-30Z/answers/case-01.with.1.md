Run these from the root of the merging checkout, in order. Don't run `pnpm check` by hand: the push hook runs it in step 9. I haven't run any of this.

**1. Confirm the merge is still open and nobody has pushed to your branch since 15 December.**
```sh
git fetch origin
git branch --show-current
git rev-parse HEAD MERGE_HEAD | tee /tmp/hub-merge-parents
git diff --name-only
git rev-list --count HEAD..origin/feat/hub-planner
```
Expect `feat/hub-planner`, two commit ids, no file names, then `0`. Stop if `MERGE_HEAD` doesn't resolve (the merge is no longer open) or the count isn't `0` (the push would be rejected).

**2. Type-check, to catch old call signatures and dead imports that merged without a conflict.**
```sh
pnpm type-check
```

**3. Fix lint now, so it doesn't fail the commit or the push.**
```sh
pnpm lint:fix
```

**4. Run the two planner tests, to show the planner is still wired in after the merge.**
```sh
pnpm --filter ./apps/hub run test register.integration spans.integration
```
Check that the output names both files. `apps/hub/package.json` wasn't in the folder, so I'm assuming its `test` script accepts file filters.

**5. Run all the tests, to catch regressions while the merge is still uncommitted.**
```sh
pnpm test
```

**6. Stage the fixes from steps 2 to 5, so they go into the merge commit.**
```sh
git diff --name-only
git add -u
git status --short
```
`git add -u` is safe only if step 1 listed no files; otherwise use `git add <path>` for each fix. Also add by path any `??` file that is part of a fix.

**7. Get the merge reviewed, looking only at what was decided by hand.**
```sh
git diff --cached AUTO_MERGE > /tmp/hub-merge-review.diff
```
Give the reviewers that file. Ask them to check that both planner handlers are wrapped in `observability` the way `main`'s handlers are, not just passed the argument. If anything changes, repeat steps 2 to 6.

**8. Commit the merge and check that it has both parents.**
```sh
git diff --name-only
git diff --cached --check | grep 'leftover conflict marker'
```
Both should print nothing. Then:
```sh
cat > /tmp/hub-merge-msg <<'EOF'
Merge main into feat/hub-planner

Resolve 31 conflicts and regenerate the lockfile.
Pass the new required observability argument to registerHandlers
in both planner handlers.
Point the planner's date-label import at its replacement.
EOF
git commit -F /tmp/hub-merge-msg
git log -1 --format=%P | tr ' ' '\n' | diff - /tmp/hub-merge-parents && echo "parents OK"
```
If the pre-commit hook fails, the merge stays open: fix, stage, and run the commit again.

**9. Push, which runs the full check and updates the open pull request.**
```sh
git push origin feat/hub-planner
```
The check took 16m 09s on 11 December, so keep the machine awake and don't edit files while it runs. If it fails, nothing has been pushed: fix it, make a normal follow-up commit, and push again. Don't use `--no-verify`.

**10. Confirm that GitHub has the merge and the pull request shows it.**
```sh
git rev-parse HEAD
git ls-remote origin refs/heads/feat/hub-planner
gh pr view feat/hub-planner --json url,state,headRefOid,mergeable
```
All three should show the same commit id, with the state `OPEN`. That is today's result.

If `mergeable` says `CONFLICTING`, `main` has moved since this merge was opened. Leave that for a separate, smaller merge.

**Time:** going by the 11 December log, the checks and push take about 25 minutes of machine time: type-check about 3, lint about 2, tests about 4 and push about 16. Review and any fixes are extra, and each failed push can cost up to another 16 minutes.
