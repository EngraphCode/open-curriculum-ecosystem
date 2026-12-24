Steps 1-5 are for today, before the 16:00 meeting. Steps 6A and 6B wait for the leads' choice. Run everything from the repo root.

## Before 16:00

**1. Confirm the merge is still as `state.md` describes it.** The note is from 15 December.

```sh
git rev-parse --verify MERGE_HEAD
git ls-files -u
git diff --stat
git grep -nE '^(<<<<<<<|>>>>>>>)'
```

The first command should print a hash and the other three nothing. Any output from `git diff --stat` is unstaged work: look at it and stage what belongs, because the checks test the working tree but the commit takes only what is staged.

**2. Install from the merged lockfile.** This proves the lockfile matches the merged `package.json` files and avoids false failures from old dependencies.

```sh
pnpm install --frozen-lockfile
```

**3. Run every check and keep the logs.** This shows whether the merged code holds together, and lists all the breakage at once.

```sh
mkdir -p ~/merge-check
pnpm format-check 2>&1 | tee ~/merge-check/format.log
pnpm exec turbo run build type-check lint test test:e2e --continue 2>&1 | tee ~/merge-check/turbo.log
pnpm knip 2>&1 | tee ~/merge-check/knip.log
```

These are the parts of `pnpm check`, which stops at the first failure. The full check took 16m 09s on the 11 December push, so allow at least that. With `--continue`, one broken package can also fail those that depend on it, so look for the earliest error.

**4. Run the two planner tests by name.** This shows whether the planner is still wired in, which a clean type-check cannot prove.

```sh
git diff --cached --stat -- apps/hub/src/planner/register.integration.test.ts apps/hub/src/planner/spans.integration.test.ts
pnpm --filter ./apps/hub run test register.integration.test spans.integration.test 2>&1 | tee ~/merge-check/planner.log
```

The first command should print nothing, meaning the merge did not alter the tests. Check that the second names both files as run. I couldn't see the hub's test script, so I'm assuming it accepts file names, as Vitest and Jest do.

**5. Write the page and send it to both leads.** This is what they need to choose between the two options.

```sh
grep -nE 'error TS|FAIL|Failed:|ERROR|✖' ~/merge-check/*.log
cat > ~/merge-check/page.md <<'EOF'
# Merge of main into feat/hub-planner: does it hold together?

**Answer:** <yes / no, in one sentence>

**Planner still wired in:** register test <pass/fail>, spans test <pass/fail>

**Checks:** format <>, build <>, type-check <>, lint <>, test <>, e2e <>, knip <>

| What is broken | File(s) | Cause | Size of fix |
|---|---|---|---|
| | | | |

**Not checked:** <anything that did not run>
EOF
open -t ~/merge-check/page.md
```

The `grep` is only a starting point, so read the logs around each hit. Record failures rather than fixing them, so the page describes the resolution being judged.

**Stop here until the leads have chosen: no commit, no abort, no push.**

## After they choose

### 6A. Keep this resolution

**Fix what the page lists, then stage it.** This puts the fixes into the merge commit.

```sh
git add <fixed files>
git status
```

**Commit the merge.** This closes it. The pre-commit hook runs the secret scan, format check and lint on changed files.

```sh
git commit --no-edit
```

**Push.** This sends it to GitHub. The pre-push hook runs the full `pnpm check` on the result, so there is no need to run it separately first.

```sh
git push origin feat/hub-planner
```

### 6B. Start again as two smaller merges

**Save this resolution under a local tag.** Aborting would otherwise throw away the work on all 31 files.

```sh
git tag merge-attempt-1 "$(git write-tree)"
git ls-tree --name-only merge-attempt-1
```

**List `main`'s commits.** This is for picking the split point with the leads.

```sh
git log --first-parent --oneline HEAD..MERGE_HEAD
```

**Abort, once the tag lists your files.** This returns the branch to where it was before the merge.

```sh
git merge --abort
pnpm install --frozen-lockfile
```

**Merge up to the split point.** This is the first of the two merges.

```sh
git merge <split-commit>
```

**Reuse earlier resolutions where they still fit.** This saves resolving the same conflict twice. Check each file, since the saved version includes changes from all of `main`.

```sh
git restore --source=merge-attempt-1 -- <path>
git add <path>
```

**Commit and push the first merge.** The hooks check it before the second one starts.

```sh
git commit --no-edit
git push origin feat/hub-planner
```

**Do the second merge.** This brings in the rest of `main`; resolve, commit and push it the same way.

```sh
git merge main
```
