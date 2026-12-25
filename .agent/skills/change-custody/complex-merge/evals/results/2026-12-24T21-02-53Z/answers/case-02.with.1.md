Your merge has had no type-check or test run since it was opened, and the commit hook runs neither. The leads' page therefore needs checks run by hand now. I haven't run any of these commands. Use them from the repo root.

## Before 16:00

**1. Confirm the merge is still open and fully staged.** `state.md` is dated 15 December, so the tree may have moved since.

```bash
git branch --show-current
git rev-parse HEAD MERGE_HEAD
git diff --name-only --diff-filter=U
git diff --name-only
git diff --cached --check
git status --short
```

Expect `feat/hub-planner`, two commit ids and no output from the three `git diff` commands. In the status, every staged path should belong to the merge. If `MERGE_HEAD` does not resolve, stop: the merge is no longer open.

**2. Run the two tests written for this merge.** They show whether the planner is still wired in.

```bash
pnpm --dir apps/hub test src/planner/register.integration.test.ts src/planner/spans.integration.test.ts 2>&1 | tee /tmp/merge-planner-tests.log
```

`apps/hub/package.json` isn't in the copy, so I'm assuming its `test` script accepts file paths. Check that the output names both files. Continue to step 3 even if they fail.

**3. Check the whole merged codebase.** Type-check finds old call signatures and missing imports in files that merged without a conflict; the tests find changed behaviour.

```bash
pnpm exec turbo run build type-check test test:e2e --continue 2>&1 | tee /tmp/merge-checks.log
```

`--continue` keeps going after a failure, so you get the full list of breaks. These four took about 13m 36s in the 11 December push, so start by 15:30 at the latest. Lint, formatting and knip can wait for the push, since they don't decide whether the code holds together.

**4. While step 3 runs, get a second person to read the resolutions.** They can catch a wrong choice that compiles and passes.

```bash
git diff --stat AUTO_MERGE
git diff AUTO_MERGE
```

This shows what was changed by hand on top of Git's automatic merge. Look hardest at the two `registerHandlers` calls and the `date-label` replacement.

**5. Pull out the failures.** This gives you the broken files for the page.

```bash
grep -nE "error TS|FAIL|ERROR|Failed:|Tasks:" /tmp/merge-planner-tests.log /tmp/merge-checks.log
git diff --name-only AUTO_MERGE
```

A broken file missing from the second list merged automatically and has not been touched by hand. Record breaks rather than fixing them before the meeting, so the page describes the resolution the leads are judging.

**6. Write the page.** This is what the leads decide from.

```markdown
# Merge of main into feat/hub-planner: does it hold together?

**Answer:** <yes / no, with N breaks in N files>

| Check | Result |
|---|---|
| Planner wiring tests (2 files) | |
| Build | |
| Type-check | |
| Tests | |
| End-to-end tests | |

**What is broken**
| File | What breaks | Conflict resolved by hand, or merged automatically |
|---|---|---|

**Found in the read-through:** <findings, or none>
**Not checked:** lint, formatting, unused code (knip)
**To decide:** keep this resolution, or start again as two smaller merges
```

**Stop here until the leads have chosen. Do not commit or push.**

## If they keep this resolution

**7. Fix any breaks, stage them by path, and rerun the checks that failed.** This keeps known failures out of the commit.

```bash
git add <each fixed file>
```

**8. Recheck the state, then commit the whole merge.** Give no paths, because Git refuses to commit part of a merge.

```bash
git rev-parse HEAD MERGE_HEAD
git diff --name-only
git diff --cached --check
git status --short
echo "Merge main into feat/hub-planner" > /tmp/merge-message.txt
git commit -F /tmp/merge-message.txt
```

**9. Confirm it is a real merge commit.** It should print the same two ids as step 8, in the same order.

```bash
git log -1 --format=%P
```

**10. Push.** The hook runs the secret scan and the full `pnpm check`, which took 16m 09s last time, so don't run that check separately first.

```bash
git push origin feat/hub-planner
```

## If they start again as two merges

**7. Save the current resolution on a local branch.** Aborting discards it, and much of it may be reusable.

```bash
git diff --name-only
git status --short
git branch saved-merge-resolution "$(git commit-tree "$(git write-tree)" -p HEAD -p MERGE_HEAD -m 'Saved resolution of main into feat/hub-planner')"
git diff --cached --stat saved-merge-resolution
```

The first and last commands should print nothing. Stage any unstaged fix or needed `??` file before running the third. Nothing leaves your machine.

**8. Close the open merge.** This returns the branch to its state before the merge, with the two planner tests still committed.

```bash
git merge --abort
git status --short
```

The leads' split then sets the steps for the two new merges. You can reuse a saved file with `git restore --source=saved-merge-resolution -- <path>`, but check it first, since it reflects all of `main`.
