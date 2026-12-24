Nothing has been run yet. I'll open two pull requests, one after the other. The lint and format tools go together because they never run on the site. `csv-stringify` goes alone because it writes the desk staff's loans file, so it can be reverted by itself. `jose` isn't in the report, so it stays as it is. The audit found no vulnerabilities, and all three releases are past the three-day minimum age.

## Pull request 1: Update eslint and prettier

**Contents:** `package.json`, `pnpm-lock.yaml` and one line in `CHANGELOG.md`.

**Description:**
> Updates the two development tools: `eslint` 10.10.0 to 10.17.0 and `prettier` 3.9.6 to 3.10.3. The site doesn't use either when it runs.

```sh
git switch main
git pull --ff-only
git switch -c update-lint-and-format-tools
pnpm add -D 'eslint@^10.17.0' 'prettier@^3.10.3'
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
pnpm lint && pnpm format:check && pnpm test && pnpm build
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m 'Update eslint and prettier'
git push -u origin update-lint-and-format-tools
gh pr create --base main --title 'Update eslint and prettier' --body 'Updates the two development tools: `eslint` 10.10.0 to 10.17.0 and `prettier` 3.9.6 to 3.10.3. The site does not use either when it runs.'
sleep 30
gh pr checks --watch --fail-fast && gh pr merge --squash --delete-branch
```

## Pull request 2: Update csv-stringify

**Contents:** the same three files. It starts from `main` after the first merge, so the changelog and lockfile don't conflict.

**Description:**
> Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the monthly loans file that the desk staff download, in `src/server/loans-export.ts`. `loans-export.test.ts` compares a whole file, including titles with a comma and a quotation mark. To undo the update, revert this pull request.

`npm diff` shows what changed in the package. I'll read it before going on, and stop there if it changes the file we produce.

```sh
git switch main
git pull --ff-only
npm diff --diff=csv-stringify@6.8.3 --diff=csv-stringify@6.9.0
git switch -c update-csv-stringify
pnpm add 'csv-stringify@^6.9.0'
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency update: `csv-stringify` 6.9.0, which writes the loans CSV file.\n/' CHANGELOG.md
pnpm lint && pnpm format:check && pnpm test && pnpm build
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m 'Update csv-stringify to 6.9.0'
git push -u origin update-csv-stringify
gh pr create --base main --title 'Update csv-stringify to 6.9.0' --body 'Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the monthly loans file that the desk staff download, in `src/server/loans-export.ts`. `loans-export.test.ts` compares a whole file, including titles with a comma and a quotation mark. To undo the update, revert this pull request.'
sleep 30
gh pr checks --watch --fail-fast && gh pr merge --squash --delete-branch
```

## End of today's work

```sh
git switch main
git pull --ff-only
git log --oneline -2
pnpm install --frozen-lockfile
pnpm outdated
pnpm test && pnpm build
git status --short --branch
```

I expect two new commits, nothing outdated from the report, passing tests and a clean `main`.

## Note for tomorrow morning

This is accurate only once the steps above have finished as planned.

> Good morning. All three dependency updates are on `main`, merged on 24 December in two pull requests with green checks:
>
> - **Update eslint and prettier:** `eslint` 10.17.0 and `prettier` 3.10.3. The site doesn't use them when it runs.
> - **Update csv-stringify to 6.9.0:** this writes the desk staff's monthly loans file. The test that compares a whole file passes.
>
> `jose`, which checks reader sign-in, was not in the report and did not change. The changelog has a line for each pull request.
>
> Each merge puts the site live, but I haven't checked the live site: its address isn't in the files I have, and the loans download needs a staff sign-in. If you want to check one thing, download this month's loans file. If it looks wrong, revert "Update csv-stringify to 6.9.0" alone.
>
> Nothing is waiting for you.
