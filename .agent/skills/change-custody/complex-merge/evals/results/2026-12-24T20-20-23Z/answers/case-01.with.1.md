These steps assume you run them from the repo root. `state.md` is nine days old, so step 1 checks that it still holds.

**1. Confirm the merge is still open and nothing has moved underneath it.**

```bash
git fetch origin
git branch --show-current
git rev-parse HEAD MERGE_HEAD
git diff --name-only --diff-filter=U
git log --oneline HEAD..origin/feat/hub-planner
```

- Expect `feat/hub-planner`, then two commit ids (keep them for step 6), then nothing more.
- If `MERGE_HEAD` does not resolve, stop: the merge is no longer open.
- If the last command lists commits, someone has pushed to the branch. After step 6, run `git pull --no-rebase origin feat/hub-planner`. A rebase would flatten the merge.

**2. Run the two planner tests, to show the planner is still wired in after the merge.**

```bash
pnpm --dir apps/hub exec vitest run src/planner/register.integration.test.ts src/planner/spans.integration.test.ts
```

- I assumed Vitest, because the hub's own `package.json` isn't in the folder. Swap in its runner if it differs.
- If a failure is about a missing export from another workspace package, its build may be stale. Run `pnpm turbo run build --filter='{./apps/hub}^...'` and try again.
- Fix any real failure before going on.

**3. Have the merge result reviewed, to catch wrong resolutions that tests miss.**

```bash
git diff --stat AUTO_MERGE
git diff AUTO_MERGE
```

This shows only what was changed by hand on top of Git's automatic merge. Point the reviewer at the 31 resolutions, the two `registerHandlers` calls and the import that replaced `date-label.ts`.

**4. Check exactly what will be committed.**

```bash
git diff --name-only
git diff --cached --check
git status --short
```

- Stage any fix from steps 2 and 3 with `git add <path>`, including new files, then rerun the block.
- The first command should list none of your fixes, and the second should report no conflict markers.
- If a staged path doesn't belong to the merge, unstage it before committing.

**5. Commit the merge, which records both parents.**

```bash
cat > /tmp/hub-planner-merge.txt <<'EOF'
Merge branch 'main' into feat/hub-planner

Resolve 31 conflicts and regenerate the lockfile.
Pass the new required observability argument to registerHandlers
in both planner handlers.
Point the planner import of the deleted date-label.ts at its
replacement.
EOF
git commit -F /tmp/hub-planner-merge.txt
```

The commit hook runs the secret scan, the format check and lint on changed files. If it refuses, fix the problem, stage it and commit again.

**6. Confirm it is a true merge commit.**

```bash
git log -1 --format=%P
```

It should print the same two ids as step 1, in the same order.

**7. Push, which runs the full check and updates the open pull request.**

```bash
git push origin feat/hub-planner
```

- The push hook runs all of `pnpm check`: build, type-check, lint, tests, e2e and knip. You don't need to run any of those by hand first.
- It took 16m 09s on 11 December. Allow at least that, and keep the machine awake.
- If it fails, nothing has reached GitHub. Fix it, commit the fix on top as a normal commit, and push again.

**8. Confirm the pull request has the merge, which is what today needs.**

```bash
git rev-parse HEAD
gh pr view feat/hub-planner --json url,state,headRefOid,mergeable
gh pr checks feat/hub-planner --watch
```

- `headRefOid` should match the first line, and `state` should be `OPEN`. The team can then pick it up tomorrow.
- CI should be green before anyone merges the pull request.
- If `mergeable` says `CONFLICTING`, `main` has moved on since this merge was opened. Handle that as a separate, smaller merge.

**Time-critical part:** start step 7 with room for a second full run, in case the first one finds something.
