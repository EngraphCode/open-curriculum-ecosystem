These steps end with the page for the leads, and the merge stays open and uncommitted throughout. I haven't run any of them. Paste them from the repo root, all in the same terminal.

`state.md` is dated 15 December, nine days ago, so confirm the 16:00 meeting still stands. The checks in steps 2-5 took about 14 minutes in the 11 December push log, before the merge. Leave extra time to read failures and write the page.

**1. Confirm the merge is still open and fully staged.**

```sh
OUT="$HOME/planner-merge-check"; mkdir -p "$OUT"
git rev-parse HEAD MERGE_HEAD | tee "$OUT/commits.txt"
git diff --name-only --diff-filter=U
git diff --name-only
git diff --cached --check | grep "conflict marker"
git status --short | grep '^??'
```

Expect two commit ids, then nothing from the next three commands. Any untracked file listed last should be unrelated to the merge. If `MERGE_HEAD` doesn't resolve, stop, because the merge is no longer open.

**2. Build, so later checks don't use stale output from before the merge.**

```sh
pnpm build --continue > "$OUT/build.log" 2>&1; echo "build exit $?"
```

**3. Run the two tests written for this merge, to show whether the planner is still wired in.**

```sh
pnpm --filter ./apps/hub run test src/planner/register.integration.test.ts src/planner/spans.integration.test.ts > "$OUT/planner.log" 2>&1; echo "planner exit $?"
grep -nE "register\.integration|spans\.integration" "$OUT/planner.log"
```

Both files must appear in the output. I couldn't see `apps/hub/package.json`, so if either is missing, its `test` script may not accept file paths.

**4. Type-check everything, to find old calls and dead imports in files that merged without a conflict.**

```sh
pnpm type-check --continue > "$OUT/type-check.log" 2>&1; echo "type-check exit $?"
```

**5. Run the full tests, to find behaviour that broke even though the types agree.**

```sh
pnpm test --continue > "$OUT/test.log" 2>&1; echo "test exit $?"
pnpm test:e2e --continue > "$OUT/e2e.log" 2>&1; echo "e2e exit $?"
```

**6. Pull out the failures and their files, for the page.**

```sh
grep -nE "error TS[0-9]+|FAIL|ERROR|Failed:" "$OUT"/*.log
```

If a check exited non-zero but nothing shows here, read its log directly. Record failures rather than fixing them before the meeting, so the page matches the tree.

**7. Read the hand-made resolutions, to catch a side that was dropped without failing a check.**

```sh
git diff --stat AUTO_MERGE
git diff AUTO_MERGE
```

Ideally, have someone who didn't resolve the conflicts read this.

**8. Write the page, outside the repo so it stays out of the merge.**

```sh
cat > "$OUT/page.md" <<'EOF'
# Does the merge of main into feat/hub-planner hold together?

**Answer:** [yes / no, with the reason in one sentence]

| Check | Result |
|---|---|
| Build | |
| Two planner wiring tests | |
| Type-check | |
| Tests | |
| End-to-end tests | |

## What is broken
| File | What fails | Likely size of fix |
|---|---|---|

## Concerns from reading the resolutions
[file and concern, or none]

## Not checked
Lint, formatting, unused code (knip) and the secret scan. The commit and push hooks cover these if we keep the merge.

## Decision needed
Keep this resolution, or start again as two smaller merges.
Recommendation: [one, with the reason]
EOF
open -e "$OUT/page.md"
```

I left out `pnpm check` because it stops at the first failing stage, so a formatting error could hide the results the leads need.

## After the leads choose

**If they keep it:** fix anything on the page, rerun the checks that failed, and stage the fixes by path. Then commit and push; the push hook runs the full `pnpm check`.

```sh
git diff --name-only
git commit --no-edit
git log -1 --format=%P
git push origin feat/hub-planner
```

The first command should print nothing. The third should print the two ids in `commits.txt`, in the same order.

**If they start again:** save the resolved tree first, because the abort discards it.

```sh
git archive -o "$OUT/resolved-tree.tar" "$(git write-tree)" && tar -tf "$OUT/resolved-tree.tar" | wc -l
```

Check that the file count looks right, and that step 1's `git diff --name-only` still prints nothing, since the archive holds only staged work. Then:

```sh
git merge --abort
```
