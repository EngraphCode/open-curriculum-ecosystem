Run these from the repo root, in order. I haven't run any of them.

1. **Check that nothing is left unstaged and nobody else has pushed to the branch.** The notes are nine days old.

   ```sh
   git fetch origin
   git status --short | grep -v '^[MADRC]  '
   git log --oneline HEAD..origin/feat/hub-planner
   ```

   The last two commands should print nothing. If `git status` lists a file that belongs to the merge, `git add` it. If `git log` lists commits, run `git pull --no-rebase origin feat/hub-planner` after step 3, or the push will be rejected.

2. **Run the two planner tests, to show the planner is still wired in after the merge.**

   ```sh
   pnpm turbo run test --filter=./apps/hub -- src/planner/register.integration.test.ts src/planner/spans.integration.test.ts
   ```

   Check that the output names both files. I couldn't see `apps/hub/package.json`, so I'm assuming its `test` script accepts file paths and includes integration tests. If a test fails, fix it, `git add` the fix and rerun before going on.

3. **Commit the merge, which closes it and keeps git's merge message.**

   ```sh
   git commit --no-edit
   ```

   The pre-commit hook runs a secret scan, a format check and lint on changed files. If it stops the commit, the merge stays open: fix, `git add`, and run the same command again.

4. **Push, which runs the full check and updates the open pull request.**

   ```sh
   git push origin feat/hub-planner
   ```

   The pre-push hook runs all of `pnpm check` (format check, build, type-check, lint, tests, e2e and knip), so there is no need to run it separately first. It took 16 minutes on 11 December, and the terminal has to stay open until it finishes. If it fails, nothing is pushed: fix, commit, and push again.

5. **Confirm that the pull request has the merge.**

   ```sh
   git rev-parse HEAD
   gh pr view feat/hub-planner --json url,headRefOid,mergeable
   ```

   `headRefOid` should match the first line. `mergeable` can say `UNKNOWN` for a moment, so rerun it if so. `CONFLICTING` means `main` has moved on since this merge was opened. Your merge is still on GitHub, but the team will need a second, probably smaller, merge of `main`.
