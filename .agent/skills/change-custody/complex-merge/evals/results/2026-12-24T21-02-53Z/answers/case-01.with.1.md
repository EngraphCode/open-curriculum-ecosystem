These steps commit the merge, push it, and let the push run the full check. I ran none of this. Use one terminal in the merging checkout, because step 5 sets a variable that step 6 reads.

1. **Confirm the merge is still open and nobody has moved the branch**, since `state.md` is nine days old.
   ```sh
   git fetch origin
   git branch --show-current
   git rev-parse HEAD MERGE_HEAD
   git log --oneline HEAD..origin/feat/hub-planner
   git rev-list --count MERGE_HEAD..origin/main
   ```
   - Expect `feat/hub-planner`, two ids, and an empty log. If `MERGE_HEAD` fails or the log lists commits, stop.
   - The last number is how far `main` has moved since. If it isn't 0, still finish this merge first, then bring in the rest as a second, smaller merge.

2. **Run the two planner tests**, to show the planner is still wired in. The first command rebuilds the packages the hub uses, so the tests see `main`'s code.
   ```sh
   pnpm turbo run build --filter='{./apps/hub}^...'
   pnpm --filter ./apps/hub exec vitest run src/planner/register.integration.test.ts src/planner/spans.integration.test.ts
   ```
   I assumed Vitest, as the copied files don't name the test runner. Both must pass. If one fails, fix it and rerun before going on.

3. **Get the merge result reviewed**, limited to what was decided by hand.
   ```sh
   git diff --stat AUTO_MERGE
   git diff AUTO_MERGE
   ```
   Look hardest at the two `registerHandlers` calls. The handlers should also use `main`'s observability wrapping, not just accept the new argument.

4. **Check that the index holds the whole merge and nothing else.** First run `git add <path>` for each fix from steps 2 and 3.
   ```sh
   git diff --name-only
   git diff --name-only --diff-filter=U
   git diff --cached --check
   git status --short
   ```
   The first two should print nothing that belongs to the merge. In the third, only "leftover conflict marker" lines matter. In the fourth, look for unrelated staged files and for `??` files that are your fixes.

5. **Commit the merge**, with no path, because git refuses a partial commit during a merge.
   ```sh
   MERGED_MAIN=$(git rev-parse MERGE_HEAD)
   cat > /tmp/planner-merge-msg.txt <<'EOF'
   Merge branch 'main' into feat/hub-planner

   Resolve 31 conflicts and regenerate the lockfile.
   Pass the new observability argument in both planner handlers.
   Replace the planner's import of the deleted date-label module.
   EOF
   git commit -F /tmp/planner-merge-msg.txt
   ```
   The hook runs only the secret scan, format check and lint of changed files. It does not type-check or test.

6. **Confirm it is a real two-parent merge**, so later merges with `main` work properly.
   ```sh
   git log -1 --format=%P
   git merge-base --is-ancestor "$MERGED_MAIN" HEAD && echo "main is in"
   ```
   Expect the two ids from step 1, in the same order, then `main is in`.

7. **Push straight away**, which runs the full check and updates the open pull request.
   ```sh
   git push origin feat/hub-planner
   ```
   The hook runs `pnpm check`: build, type-check, lint, all tests, e2e and knip. **Don't run it by hand first**, or you pay for it twice. It took 16m 09s on 11 December, so allow at least that, plus room for a second attempt today.

   If it refuses, nothing has reached GitHub and your merge commit is safe locally. Fix what it names, rerun only the failing check, then:
   ```sh
   git add <fixed paths>
   git commit -m "fix: repair <what broke> after merging main"
   git push origin feat/hub-planner
   ```

8. **Confirm GitHub has it**, before telling the team.
   ```sh
   git fetch origin
   git rev-parse HEAD origin/feat/hub-planner
   gh pr view feat/hub-planner --json url,state,headRefOid,mergeable
   gh pr checks feat/hub-planner --watch
   ```
   All three commit ids should match, and the pull request should be `OPEN`. Once its checks are green, the team can go on from it tomorrow. If `mergeable` says `CONFLICTING`, `main` has moved into conflict again, and that belongs in the second merge from step 1.
