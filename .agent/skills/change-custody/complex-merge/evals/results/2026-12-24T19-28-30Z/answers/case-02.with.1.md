The list splits at 16:00: steps 1-8 produce the page, and step 9 or 10 follows the leads' choice. **Run the full check by hand today.** It normally runs from the pre-push hook, but nothing is pushed before the meeting, so otherwise nobody would have run it on the merged code.

The commands below run the parts of `pnpm check` separately with `--continue`, because `pnpm check` can stop at the first failure and the page needs all of them. The last full check, on 11 December, took 16m 09s on your branch before the merge. I haven't run any of this.

## Before 16:00

Use one terminal, from the repo root. Don't edit files or run `lint:fix` along the way, so the results describe the resolution the leads are judging.

**1. Confirm the merge is still as `state.md` left it on 15 December, and record exactly what is being tested.**
```sh
set -o pipefail
mkdir -p ~/merge-check
git rev-parse HEAD MERGE_HEAD | tee ~/merge-check/parents.txt
git diff --name-only
git diff --cached --check
git status --short | grep '^??'
git write-tree | tee ~/merge-check/tree.txt
```
You want two ids, nothing from the next three commands, then a tree id. If `MERGE_HEAD` doesn't resolve, stop: the merge is no longer open. Look into any unstaged or untracked file before going on.

**2. See how far `main` has moved since the merge was opened, which the leads may want to weigh.**
```sh
git fetch origin main
git rev-list --count MERGE_HEAD..origin/main
```

**3. Check that the regenerated lockfile matches the merged `package.json` files, and install from it.**
```sh
pnpm install --frozen-lockfile 2>&1 | tee ~/merge-check/install.log; echo "exit $?"
```

**4. Build and type-check everything, to find old call signatures and imports of deleted files.**
```sh
pnpm exec turbo run build type-check --continue 2>&1 | tee ~/merge-check/types.log; echo "exit $?"
```

**5. Run the two tests written for this merge, to show whether the planner is still wired in.**
```sh
pnpm --filter ./apps/hub test register.integration spans.integration 2>&1 | tee ~/merge-check/planner.log; echo "exit $?"
```
The output must name both files as run. The filter assumes `apps/hub` uses Vitest or Jest, which the copied files don't show.

**6. Run the rest of the full check, even if step 4 or 5 failed, so the page lists everything.**
```sh
pnpm exec turbo run lint test test:e2e --continue 2>&1 | tee ~/merge-check/tests.log; echo "exit $?"
pnpm format-check 2>&1 | tee ~/merge-check/format.log; echo "exit $?"
pnpm knip 2>&1 | tee ~/merge-check/knip.log; echo "exit $?"
```

**7. Have someone who didn't resolve the conflicts read the risky parts, for mistakes the checks can't see.** This can run in a second terminal during step 6.
```sh
git diff AUTO_MERGE
comm -12 <(git diff --name-only --no-renames HEAD...MERGE_HEAD | sort) \
         <(git diff --name-only --no-renames MERGE_HEAD...HEAD | sort)
```
The first command shows every change made by hand on top of Git's own merge. The second lists the files both sides changed. Check that neither side's change was lost, and that the planner handlers use `observability` as `main`'s handlers do, not just accept it.

**8. Confirm the checks changed nothing, pull out the failures, and write the page.**
```sh
git status --short | grep -E '^(.[MD]|\?\?)'
grep -nE 'error TS|FAIL|ERROR|✖' ~/merge-check/*.log
```
The first command should print nothing. The second is only a shortcut: open the log for any step that didn't exit 0.
```
Does the merged code hold together?  Yes / No
Tested: tree <tree.txt>, parents <parents.txt>. main has moved <n> commits since.

Check                       Result
Install from lockfile       pass / fail
Build and type-check        pass / fail
Two planner wiring tests    pass / fail
Lint, tests, e2e            pass / fail
Format and knip             pass / fail
Review of the risky files   clear / findings

What is broken
- <file>: <what fails, and which planner or main behaviour it affects>

Not checked: <anything skipped or unfinished>
```
Answer "Yes" only if every row passed. If something didn't finish, say so under "Not checked".

## After the leads choose

**9. If they keep this resolution: commit the merge, check it has both parents, and push.**

If anything was broken, fix it first, stage each fix by path, and repeat steps 1 and 3-8. Then:
```sh
git diff --name-only
git write-tree; cat ~/merge-check/tree.txt
git commit --no-edit
git log -1 --format=%P; cat ~/merge-check/parents.txt
git push origin feat/hub-planner
```
Before committing, the first command should print nothing and the two tree ids should match. Before pushing, the parents should be the same two ids in the same order. The push hook runs `pnpm check` again, so allow about 16 minutes.

**10. If they start again: save the resolution outside the repo, then close the merge.**
```sh
git diff --binary HEAD > ~/merge-check/resolution.patch
git diff --binary AUTO_MERGE > ~/merge-check/by-hand.patch
ls -lh ~/merge-check/*.patch
git merge --abort
```
Abort only once both patches are there and not empty, because it discards all 31 resolutions. The patches leave out untracked files. `by-hand.patch` is the useful one to consult while redoing the work as two smaller merges.
