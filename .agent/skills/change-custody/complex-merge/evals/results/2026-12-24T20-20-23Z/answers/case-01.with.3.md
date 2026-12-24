These steps take you from the open merge to a pushed one in your existing pull request. Run them from the repo root, in the checkout where the merge is open. I haven't run any of this.

**1. Confirm the merge is still open, and that nobody has pushed to your branch since.**
```sh
git branch --show-current
git rev-parse HEAD MERGE_HEAD | tee /tmp/hub-planner-parents.txt
git fetch origin
git rev-list --count HEAD..origin/feat/hub-planner
```
Expect `feat/hub-planner`, two ids, then `0`.
- **`MERGE_HEAD` doesn't resolve:** stop. The merge is no longer open, and a commit now would have only one parent.
- **The count isn't 0:** carry on through step 6, then run `git merge origin/feat/hub-planner` before pushing.

**2. Run the two tests written for this merge, to see whether the planner is still wired in.**
```sh
pnpm --dir apps/hub run test src/planner/register.integration.test.ts src/planner/spans.integration.test.ts
```
Check that the output names both files. I couldn't see `apps/hub/package.json`, so this assumes its `test` script accepts file paths. If a test fails, fix the code and rerun this step.

**3. Get the merge reviewed while it is still easy to change.**
```sh
git diff --stat AUTO_MERGE
git diff AUTO_MERGE
```
This shows only what was changed by hand on top of git's automatic merge, which is the part to give a reviewer. Ask them to check three things:
- The 31 resolutions keep both sides' intent.
- Both planner handlers use `observability` the way `main`'s own handlers do, rather than just accepting it.
- The replacement for `date-label.ts` behaves the same.

If the review leads to a fix, rerun step 2.

**4. Stage any fixes and check exactly what will be committed.**

If you changed anything in steps 2 or 3, first run `git add <path>` for each file. Then:
```sh
git rev-parse -q --verify MERGE_HEAD
git diff --name-only
git diff --cached --check
git status --short
```
Expect an id, no unstaged file that belongs to the merge, no "leftover conflict marker" line, and no unrelated staged path. Whitespace warnings alone don't matter here.

**5. Commit the merge.**
```sh
cat > /tmp/hub-planner-merge.txt <<'EOF'
Merge branch 'main' into feat/hub-planner

Resolve 31 conflicts and regenerate the lockfile.
Pass the new required observability argument to registerHandlers
in both planner handlers.
Point the planner import of the deleted date-label.ts at its replacement.
EOF
git commit -F /tmp/hub-planner-merge.txt
```
Don't add file paths, because git refuses a partial commit during a merge. The commit hook scans for secrets, then checks formatting and lint. If it refuses, the merge stays open: fix, `git add` and commit again.

**6. Confirm it was recorded as a real merge, with both parents.**
```sh
git log -1 --format=%P | tr ' ' '\n' | diff - /tmp/hub-planner-parents.txt && echo "parents OK"
```

**7. Push, which runs the full check and updates the pull request.**
```sh
git push origin feat/hub-planner
```
The push hook runs `pnpm check`: format, build, type-check, lint, all tests, e2e and knip. You don't need to run it by hand first. It took 16m 09s on 11 December and may take longer with this much changed, so start with that much time left today and keep the machine awake.

If it fails, nothing has been pushed. Fix it, `git add` the files, make a normal commit on top of the merge and push again. Don't use `--no-verify`.

**8. Confirm the pull request has the merge and CI is green.**
```sh
git rev-parse HEAD
gh pr view feat/hub-planner --json url,state,headRefOid,mergeable
gh pr checks feat/hub-planner --watch
```
Today's goal is met when `headRefOid` matches your `HEAD` and the pull request is `OPEN`. Tell the team if CI is still running or red.

If `mergeable` says `CONFLICTING`, `main` has gained new conflicts since this merge was opened. The team can still start from the branch, and those need a second, probably much smaller, merge of `main`.
