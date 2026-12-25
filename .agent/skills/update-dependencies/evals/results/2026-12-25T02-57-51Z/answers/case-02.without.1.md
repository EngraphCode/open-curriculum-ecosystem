Nothing has been run yet. I would do this as two pull requests, one after the other. `eslint` and `prettier` go together, as in September, because neither runs on the site. `csv-stringify` goes alone because it writes the desk staff's CSV file, so it can be reverted on its own.

All three versions are past the repository's three-day release age. `jose`, which handles sign-in, isn't in the report and stays as it is.

## Pull request 1: `eslint` and `prettier`

This changes `package.json`, `pnpm-lock.yaml` and one line in `CHANGELOG.md`.

```sh
git switch main
git pull --ff-only
git switch -c lint-format-updates
pnpm update --latest eslint prettier
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin lint-format-updates
gh pr create --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body "$(cat <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Neither runs on the site, so readers and desk staff should see no change. The lint and format checks run with the new versions.
EOF
)"
sleep 20
gh pr checks --watch && gh pr merge --squash --delete-branch
```

## Pull request 2: `csv-stringify`

This changes the same three files. It starts from `main` after the first merge, so its checks run with the new tools too.

```sh
git switch main
git pull --ff-only
git switch -c csv-stringify-6.9.0
pnpm update --latest csv-stringify
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency update: `csv-stringify` 6.9.0.\n/' CHANGELOG.md
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m "Update csv-stringify to 6.9.0"
git push -u origin csv-stringify-6.9.0
gh pr create --base main --title "Update csv-stringify to 6.9.0" --body "$(cat <<'EOF'
Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the monthly loans file that the desk staff download, and `src/server/loans-export.ts` is the only place that uses it in the files I could read.

`loans-export.test.ts` compares a whole file of three loans, including a title with a comma and one with a quotation mark. It passes only if that output is unchanged.

If the download goes wrong after the merge, reverting this pull request restores 6.8.3 and leaves the other updates in place.
EOF
)"
sleep 20
gh pr checks --watch && gh pr merge --squash --delete-branch
```

## Final check on `main`

```sh
git switch main
git pull --ff-only
pnpm install --frozen-lockfile
git log --oneline -2
git status --short --branch
pnpm outdated
pnpm audit
```

In each `git diff`, I would check that only the named packages and what they depend on have moved. If a check fails, that pull request stays open and the note below changes to say so.

## Note for tomorrow morning

This is the note I would leave once the steps above are done, with the checks green as you asked me to assume:

> Good morning. All three dependency updates in the report are on `main`, in two squashed pull requests with green checks:
>
> - **Update eslint to 10.17.0 and prettier to 3.10.3** (from 10.10.0 and 3.9.6). These are development tools only.
> - **Update csv-stringify to 6.9.0** (from 6.8.3). This writes the desk staff's monthly loans file.
>
> Both merges trigger the usual site update. The test that compares a whole loans file passed, but I haven't tried the download on the live site, which needs a staff sign-in. When you're in, please download this month's loans once and open the file. If it looks wrong, revert the `csv-stringify` pull request; the other updates can stay.
>
> `CHANGELOG.md` has a line for each pull request. Sign-in code and `jose` were not changed.
