The full check has to be run by hand, before 16:00. It normally runs in the pre-push hook, but nothing may be pushed before the leads choose, so the hook can't give you the verdict for the page. It took 16m 09s on 11 December, so start step 5 by about 15:00.

Paste everything from the repo root, in one terminal. I haven't run any of it.

## Before 16:00

**1. Confirm the merge is open, fully staged and free of conflict markers.**
```sh
set -o pipefail
mkdir -p /tmp/merge-check
git rev-parse HEAD MERGE_HEAD | tee /tmp/merge-check/parents.txt
git diff --name-only
git diff --cached --check
git status --short | grep -v '^[MADRCT]  '
git write-tree | tee /tmp/merge-check/tree-before.txt
```
You want two ids, nothing from the next three commands (except untracked files you recognise), then a tree id. If `MERGE_HEAD` doesn't resolve, stop: the merge is no longer open. `--check` also reports whitespace errors, which don't matter here.

**2. See whether `main` has moved since this merge was opened, because the leads will want to know.**
```sh
git fetch origin main
git rev-list --count MERGE_HEAD..origin/main
```

**3. Make the installed packages match the merged lockfile, then find type errors in every package.**
```sh
pnpm install --frozen-lockfile
pnpm type-check --continue 2>&1 | tee /tmp/merge-check/type-check.log; echo "exit $?"
```
Carry on even if this fails, so the page can list everything that is broken.

**4. Run the two tests written for this merge, to show whether the planner is still wired in.**
```sh
pnpm exec turbo run build --filter='./apps/hub...' 2>&1 | tee /tmp/merge-check/hub-build.log; echo "exit $?"
pnpm --filter './apps/hub' test src/planner/register.integration.test.ts src/planner/spans.integration.test.ts 2>&1 | tee /tmp/merge-check/planner.log; echo "exit $?"
```
Check that the output names both files. I couldn't see `apps/hub`'s test script, so its arguments may need adjusting.

**5. Run everything in `pnpm check`, without stopping at the first failure.**
```sh
pnpm format-check 2>&1 | tee /tmp/merge-check/format.log; echo "exit $?"
pnpm exec turbo run build type-check lint test test:e2e --continue 2>&1 | tee /tmp/merge-check/full.log; echo "exit $?"
pnpm knip 2>&1 | tee /tmp/merge-check/knip.log; echo "exit $?"
```
The copied `package.json` has no `format-check` script, although `check` calls it. If pnpm says it is missing, that is a setup problem, not a merge failure.

**6. Confirm that the code you tested is still the code that is staged.**
```sh
git diff --name-only
git write-tree | diff - /tmp/merge-check/tree-before.txt && echo same
```
You want no files listed, then `same`.

**7. List the hand-made changes, so you can tie failures to the resolution.**
```sh
git diff --stat AUTO_MERGE
```

**8. Write the page from the logs.** Don't fix failures first: the leads are judging this resolution as it stands.
```text
Verdict: the merged code holds together / does not hold together.
Tested: tree <id>, merging <HEAD id> and <MERGE_HEAD id>. main has moved <n> commits since.
Planner wiring: register test pass/fail, spans test pass/fail.
Full check: format, build, type-check, lint, test, test:e2e, knip: pass/fail each.
Broken: <file> | <what fails> | <hand-resolved, or merged without a conflict>
Not checked: <anything that did not run>
```

**Then stop.** Don't commit, push or abort until the leads have chosen.

## After they choose

**If they keep it and the checks are green:** commit the merge, confirm its parents, then push. Fix and stage any failures first, then repeat step 5.
```sh
git commit --no-edit
git log -1 --format=%P
```
The two ids should match `parents.txt`, in the same order. Then:
```sh
git push origin feat/hub-planner
```
The push hook runs the full check again, so allow another 16 minutes or more.

**If they start again as two merges:** save this resolution on a local branch, then close the merge. The abort would otherwise throw the resolutions away.
```sh
git branch hub-planner-merge-attempt "$(git commit-tree "$(git write-tree)" -p HEAD -p MERGE_HEAD -m 'Saved merge attempt')"
git log -1 --stat --format='%H %P' hub-planner-merge-attempt
```
Only once the second command shows the saved commit with both parents:
```sh
git merge --abort
```
