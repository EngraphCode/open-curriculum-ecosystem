These steps finish the open merge. Run them from the repo root on `feat/hub-planner`. I haven't run any of them.

**1. Confirm the merge is still open and the remote branch hasn't moved.** `state.md` is nine days old.
```sh
git fetch origin
git rev-parse HEAD MERGE_HEAD
git log --oneline HEAD..origin/feat/hub-planner
```
Note the two ids for step 7. Stop if `MERGE_HEAD` doesn't resolve or the log prints any commits.

**2. Type-check, to catch callers and imports that merged cleanly but no longer fit `main`.**
```sh
pnpm type-check
```

**3. Run the two planner tests, to show the planner is still wired in.** They haven't run since the merge opened.
```sh
pnpm turbo run test --filter=./apps/hub -- src/planner/register.integration.test.ts src/planner/spans.integration.test.ts
```
Check that the output names both files. I assumed the hub's `test` script accepts file paths, since its `package.json` isn't in the folder.

**4. Review what was changed by hand, ideally with a second reader.** This shows your resolutions and repairs against git's automatic merge.
```sh
git diff AUTO_MERGE
```
If steps 2-4 lead to a fix, `git add <path>` it and rerun steps 2 and 3.

**5. Check that the commit will contain exactly the merge.**
```sh
git diff --name-only
git diff --cached --check
git status --short
```
- The first command should list no conflicts and none of your fixes.
- The second should report no conflict markers. Whitespace warnings alone don't matter here.
- In the third, every staged file should belong to the merge, and no `??` file should be part of your work.

**6. Commit the merge.** The pre-commit hook runs the secret scan, format check and lint on changed files.
```sh
git commit -m "Merge branch 'main' into feat/hub-planner"
```
Don't add file paths, as git refuses a partial commit during a merge.

**7. Confirm it is a real merge commit.** This should print the two ids from step 1, in the same order.
```sh
git log -1 --format=%P
```

**8. Push, which runs the full gate and updates the open pull request.**
```sh
git push origin feat/hub-planner
```
The pre-push hook runs all of `pnpm check`, so you don't need to run it by hand first. It took 16m 09s on 11 December; allow at least that and leave the working tree alone while it runs. If it fails, nothing is pushed: fix it, commit the fix on top, and push again.

**9. Confirm that the pull request has the merge.**
```sh
git rev-parse HEAD
gh pr view feat/hub-planner --json url,state,headRefOid,mergeable
```
Today's work is done when `state` is `OPEN` and `headRefOid` matches the first id. If `mergeable` is `CONFLICTING`, `main` has moved since this merge was opened. Handle that as a separate, smaller merge on top.
