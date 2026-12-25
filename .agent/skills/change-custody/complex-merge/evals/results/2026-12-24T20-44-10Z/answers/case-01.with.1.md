Run these from the repo root, in the checkout where the merge is open. If a step fails, stop there: fix it, then rerun from step 2. I've run none of this.

**1. Confirm that the merge is still open and nobody has pushed to the branch.** The state note is nine days old.
```bash
git fetch origin
git branch --show-current
git rev-parse HEAD MERGE_HEAD | tee /tmp/merge-parents.txt
git diff --name-only --diff-filter=U
git log --oneline HEAD..origin/feat/hub-planner
```
Expect `feat/hub-planner`, two ids, then nothing. If `MERGE_HEAD` doesn't resolve, stop, because a commit now would not be a merge. If the last command lists commits, the push would be rejected, so sort that out first.

**2. Type-check, to catch old calls and imports in files that merged without a conflict.**
```bash
pnpm type-check
```

**3. Fix lint before the tests, so they run on the final code.**
```bash
pnpm lint:fix
```

**4. Run all the unit tests, to find behaviour the merge broke.**
```bash
pnpm test
```

**5. Run the two planner tests by name, to show the planner is still wired in.** They have not run since the merge opened.
```bash
pnpm --filter ./apps/hub run test src/planner/register.integration.test.ts src/planner/spans.integration.test.ts
```
Check that the output names both files. I couldn't see `apps/hub`'s own test script, so adjust the command if it doesn't accept paths.

**6. Get the merge result reviewed before it is committed.** This diff shows the hand-made changes on top of git's automatic merge.
```bash
git diff AUTO_MERGE
```
Have the reviewer check the conflict resolutions, and that both planner handlers use `observability` the way `main`'s handlers do, not just accept it. If the review changes code, repeat steps 2 to 5.

**7. Stage the fixes from steps 2 to 6, by path.**
```bash
git status --short
git add path/to/fixed-file.ts   # replace with your paths
```
Skip `git add` if there were no fixes. Avoid `git add -A`, which could pull unrelated files into the merge.

**8. Check exactly what will be committed.**
```bash
git rev-parse HEAD MERGE_HEAD | diff - /tmp/merge-parents.txt && echo "parents unchanged"
git diff --name-only
git diff --cached --check | grep "conflict marker"
git diff --cached --stat
```
Expect `parents unchanged`, none of your fixes in the second output, nothing from the third, and only merge files in the last.

**9. Commit the merge.** The pre-commit hook scans for secrets and checks format and lint. Don't add a path, because git refuses partial commits during a merge.
```bash
cat > /tmp/merge-message.txt <<'EOF'
chore: merge main into feat/hub-planner

Resolve 31 conflicts and regenerate the lockfile.
Pass the new observability argument in both planner handlers.
Point the planner's date-label import at its replacement.
EOF
git commit -F /tmp/merge-message.txt
```

**10. Confirm that it is a real merge commit with the right two parents.**
```bash
git log -1 --format=%P | tr ' ' '\n' | diff - /tmp/merge-parents.txt && echo "merge commit OK"
```

**11. Push, which runs the full gate and updates the open pull request.**
```bash
git push origin feat/hub-planner
```
The pre-push hook runs `pnpm check`: format, build, type-check, lint, tests, e2e and knip. It took 16m 09s on 11 December, so there's no need to run it by hand first. This is the first time the build, e2e and knip run on the merge, so leave time for a second push. If it fails, nothing is pushed: fix it, make a normal follow-up commit, and push again. Don't use `--no-verify`.

**12. Confirm that the merge is on GitHub in the pull request.**
```bash
git fetch origin
git rev-parse HEAD origin/feat/hub-planner
gh pr view feat/hub-planner --json url,state,headRefOid,mergeable
```
All three ids should match and the state should be `OPEN`. `mergeable` can say `UNKNOWN` for a moment, so rerun it. `CONFLICTING` means `main` has moved since this merge was opened. Today's result still stands, but tell the team that a smaller second merge is needed.
