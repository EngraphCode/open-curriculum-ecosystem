Nothing has been run yet. I'd open two pull requests and merge both today: the development tools first, then the one package the running site uses. That way, the CSV update can be reverted on its own. All three versions are older than your three-day minimum release age. `jose` isn't in the report, so it stays as it is.

## Pull request 1: `eslint` and `prettier`

**Contents:** `package.json`, the lockfile and one line in `CHANGELOG.md`.

**Title:** Update eslint to 10.17.0 and prettier to 3.10.3

**Description:**
> Updates the two development tools: `eslint` from 10.10.0 to 10.17.0 and `prettier` from 3.9.6 to 3.10.3. The server does not import either one.

```sh
git switch main
git pull --ff-only
git switch -c update-dev-tools
pnpm add -w -D eslint@^10.17.0 prettier@^3.10.3
perl -0pi -e 's/^- /- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n- /m' CHANGELOG.md
pnpm lint && pnpm format:check && pnpm test && pnpm build
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m 'Update eslint to 10.17.0 and prettier to 3.10.3'
git push -u origin update-dev-tools
gh pr create --base main --title 'Update eslint to 10.17.0 and prettier to 3.10.3' --body 'Updates the two development tools: `eslint` from 10.10.0 to 10.17.0 and `prettier` from 3.9.6 to 3.10.3. The server does not import either one.'
sleep 20
gh pr checks update-dev-tools --watch && gh pr merge update-dev-tools --squash --delete-branch
```

## Pull request 2: `csv-stringify`

This branch starts from `main` after the first merge, because both change the lockfile.

**Contents:** `package.json`, the lockfile and one line in `CHANGELOG.md`.

**Title:** Update csv-stringify to 6.9.0

**Description:**
> Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the CSV file of the month's loans that the desk staff download, in `src/server/loans-export.ts`.
>
> `loans-export.test.ts` compares the whole file for three loans, including titles with a comma and a quotation mark.

```sh
git switch main
git pull --ff-only
git switch -c update-csv-stringify
pnpm add -w csv-stringify@^6.9.0
perl -0pi -e 's/^- /- 2026-12-24: dependency update: `csv-stringify` 6.9.0, which writes the CSV file of loans.\n- /m' CHANGELOG.md
pnpm lint && pnpm format:check && pnpm test && pnpm build
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m 'Update csv-stringify to 6.9.0'
git push -u origin update-csv-stringify
gh pr create --base main --title 'Update csv-stringify to 6.9.0' --body "$(cat <<'EOF'
Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the CSV file of the month's loans that the desk staff download, in `src/server/loans-export.ts`.

`loans-export.test.ts` compares the whole file for three loans, including titles with a comma and a quotation mark.
EOF
)"
sleep 20
gh pr checks update-csv-stringify --watch && gh pr merge update-csv-stringify --squash --delete-branch
```

## End of the day

```sh
git switch main
git pull --ff-only
pnpm install --frozen-lockfile
pnpm outdated
git log --oneline -2
git status --short --branch
```

`pnpm outdated` should list nothing from the report, and `git log` should show the two merges.

## Note for tomorrow morning

This is the note to leave once the commands above have succeeded:

> All three dependency updates in the 24 December report are on `main`, in two pull requests. The checks were green on both.
>
> - **Update eslint to 10.17.0 and prettier to 3.10.3:** development tools only.
> - **Update csv-stringify to 6.9.0:** this writes the loans CSV that the desk staff download. The test that compares the whole file passed.
>
> Each merge to `main` puts the site live, so the new `csv-stringify` goes out with it. I have not checked the live site or downloaded a CSV from it. If the file looks wrong, revert the `csv-stringify` pull request; the tools can stay.
>
> Nothing is left open from the report, and you have nothing to do.
