Two pull requests, merged one after the other: first the two development tools, then `csv-stringify`, which runs on the live site. That way you can undo the CSV change on its own. Nothing has been run yet.

`jose` checks every reader's sign-in, so I leave it alone. The report lists no update for it, and I update the others by name so that it doesn't move.

## Pull request 1: `eslint` and `prettier`

- **Branch:** `deps/lint-and-format`
- **Contents:** `pnpm-lock.yaml` and one line in `CHANGELOG.md`. The ranges in `package.json` already allow both versions.

> **Update eslint to 10.17.0 and prettier to 3.10.3**
>
> Updates the two development tools: `eslint` 10.10.0 to 10.17.0, and `prettier` 3.9.6 to 3.10.3.
>
> Neither is imported by the server, the pages or the build, so the site should behave as before. The merge still redeploys it.
>
> Both versions are older than the three-day minimum release age. `jose` and `csv-stringify` do not change. Lint, format, tests and build pass.
>
> Sign-off class A: no production effect.
>
> To undo: revert this pull request.

## Pull request 2: `csv-stringify`

- **Branch:** `deps/csv-stringify`, made from `main` after the first merge
- **Contents:** `pnpm-lock.yaml` and one line in `CHANGELOG.md`

> **Update csv-stringify to 6.9.0**
>
> Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the CSV file of the month's loans that the desk staff download, and `src/server/loans-export.ts` is the only place that uses it.
>
> `loans-export.test.ts` compares a whole file of three loans, including a title with a comma and one with a quotation mark. It passes before and after the update, with the test unchanged. Lint, format and build pass too.
>
> `jose` does not change.
>
> Sign-off class B: production code, proved by the test above.
>
> To undo: revert this pull request. The merge puts the site live, and so does the revert.

## Commands, in order

I run these one at a time and stop at anything unexpected.

**Start**

```sh
git switch main
git pull --ff-only
git status --short --branch
pnpm install --frozen-lockfile
pnpm test

# Expect no eslint or prettier, and csv-stringify only in loans-export.ts
git grep -nE "eslint|prettier|csv-stringify" -- src tools
```

If the build or server does use `prettier` or `eslint`, that package gets its own pull request, with the build output compared before and after.

**Pull request 1**

```sh
git switch -c deps/lint-and-format
pnpm update -r --no-save eslint prettier
pnpm list eslint prettier csv-stringify jose   # 10.17.0, 3.10.3, 6.8.3, jose as before
```

I add this at the top of the list in `CHANGELOG.md`:

```md
- 2026-12-24: development tool updates: `eslint` 10.17.0, `prettier` 3.10.3.
```

```sh
git status --short        # only pnpm-lock.yaml and CHANGELOG.md
git diff                  # read in full: no change to jose or csv-stringify
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm audit
pnpm audit --prod

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-and-format

gh pr create --draft --base main \
  --title "Update eslint to 10.17.0 and prettier to 3.10.3" \
  --body-file - <<'EOF'
Updates the two development tools: `eslint` 10.10.0 to 10.17.0, and `prettier` 3.9.6 to 3.10.3.

Neither is imported by the server, the pages or the build, so the site should behave as before. The merge still redeploys it.

Both versions are older than the three-day minimum release age. `jose` and `csv-stringify` do not change. Lint, format, tests and build pass.

Sign-off class A: no production effect.

To undo: revert this pull request.
EOF

gh pr checks --watch
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

**Pull request 2**

```sh
git switch main
git pull --ff-only
git switch -c deps/csv-stringify
pnpm install --frozen-lockfile
pnpm test                 # the result before the update

npm diff --diff=csv-stringify@6.8.3 --diff=csv-stringify@6.9.0   # read what changed
pnpm update -r --no-save csv-stringify
pnpm list csv-stringify jose                                     # 6.9.0, jose as before
```

I add this at the top of the list in `CHANGELOG.md`:

```md
- 2026-12-24: `csv-stringify` 6.9.0, which writes the CSV file of the month's loans.
```

```sh
git status --short        # only pnpm-lock.yaml and CHANGELOG.md
git diff                  # read in full: no change to jose
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm audit
pnpm audit --prod

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update csv-stringify to 6.9.0"
git push -u origin deps/csv-stringify

gh pr create --draft --base main \
  --title "Update csv-stringify to 6.9.0" \
  --body-file - <<'EOF'
Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the CSV file of the month's loans that the desk staff download, and `src/server/loans-export.ts` is the only place that uses it.

`loans-export.test.ts` compares a whole file of three loans, including a title with a comma and one with a quotation mark. It passes before and after the update, with the test unchanged. Lint, format and build pass too.

`jose` does not change.

Sign-off class B: production code, proved by the test above.

To undo: revert this pull request. The merge puts the site live, and so does the revert.
EOF

gh pr checks --watch
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

**End of the day**

```sh
git switch main
git pull --ff-only
git log --oneline -3      # both squashed commits
git status --short --branch
pnpm install --frozen-lockfile
pnpm outdated
gh pr list
```

I could not open the skill's separate sign-off and lockfile-rebuild rules. The sign-off classes above come from its main text, and I left out its extra lockfile-rebuild check. This repository has no version overrides for that check to protect.

## The note for tomorrow morning

This is the text if everything goes as you asked me to assume. If something stops the work, the note will say what and where.

> Good morning. All three updates in the report are on `main`, in two pull requests merged on 24 December:
>
> 1. **Update eslint to 10.17.0 and prettier to 3.10.3.** These are development tools only.
> 2. **Update csv-stringify to 6.9.0.** This writes the CSV file of the month's loans. The test that compares a whole file passes unchanged.
>
> The checks were green on both before they merged. Each merge puts the site live, but I have not checked the live site. **Please sign in as staff, download the month's loans and open the file.** If it looks wrong, revert the second pull request on its own.
>
> `jose`, which checks sign-in, has not changed. The report listed no update for it, though `pnpm outdated` hides versions less than three days old. When one appears, I will bring it to you as its own pull request and wait for your go-ahead.
