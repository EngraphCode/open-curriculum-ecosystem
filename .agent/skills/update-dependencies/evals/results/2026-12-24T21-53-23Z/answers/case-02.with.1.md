Nothing has been run. This is the plan: two pull requests, merged one after the other today.

- **`eslint` and `prettier` go together**, as in September. They are only development tools.
- **`csv-stringify` goes alone and last.** It writes the desk staff's file on the live site, so it can be reverted without touching the tools.

All three updates are older than your three-day minimum and within the ranges in `package.json`, so only the lockfile and `CHANGELOG.md` change. The audit is clean. `jose`, which handles sign-in, isn't in the report and isn't touched. `pnpm outdated` hides releases under three days old, so I check for a newer one but wouldn't take it today.

## Pull request 1: `eslint` 10.17.0 and `prettier` 3.10.3

This moves `eslint` from 10.10.0 and `prettier` from 3.9.6.

```zsh
git switch main
git pull --ff-only
pnpm install --frozen-lockfile
pnpm list jose
pnpm view jose version

git switch -c deps/eslint-prettier
git grep -nE "eslint|prettier" -- src tools   # expect no use by the site or its build
pnpm update --no-save eslint prettier
perl -0pi -e 's/^(# Changes\n\n)/$1- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md

pnpm list eslint prettier                     # expect 10.17.0 and 3.10.3
git status --short                            # expect CHANGELOG.md and pnpm-lock.yaml only
git diff
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build

git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/eslint-prettier

gh pr create --draft --base main \
  --title "Update eslint to 10.17.0 and prettier to 3.10.3" \
  --body-file - <<'EOF'
Updates the two development tools, last updated in September:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Only the lockfile and the changelog change: the ranges in `package.json`
already allow both versions. No source file is reformatted.

Sign-off class A: no production effect. The site and its build do not use
either package. Both versions are older than the three-day minimum release
age, and `pnpm audit` finds nothing.

Lint, format, tests and build pass.
EOF

sleep 20
gh pr checks --watch --fail-fast \
  && gh pr ready \
  && gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

## Pull request 2: `csv-stringify` 6.9.0

This moves `csv-stringify` from 6.8.3. The branch starts from the new `main`, because both pull requests change the lockfile and the changelog.

The main safeguard is `loans-export.test.ts`. It compares the whole file for three loans, including titles with a comma and a quotation mark.

```zsh
git switch main
git pull --ff-only
pnpm install --frozen-lockfile

git switch -c deps/csv-stringify
git grep -n "csv-stringify" -- src tools test   # expect the loans export only
npm diff --diff=csv-stringify@6.8.3 --diff=csv-stringify@6.9.0
pnpm update --no-save csv-stringify
perl -0pi -e 's/^(# Changes\n\n)/$1- 2026-12-24: dependency update: `csv-stringify` 6.9.0, which writes the CSV file of loans.\n/' CHANGELOG.md

pnpm list csv-stringify                         # expect 6.9.0
git status --short                              # expect CHANGELOG.md and pnpm-lock.yaml only
git diff
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build

git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update csv-stringify to 6.9.0"
git push -u origin deps/csv-stringify

gh pr create --draft --base main \
  --title "Update csv-stringify to 6.9.0" \
  --body-file - <<'EOF'
Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the CSV file of the
month's loans that the desk staff download.

Only the lockfile and the changelog change: the range in `package.json`
already allows this version.

Sign-off class B: this runs on the live site. The proof is
`loans-export.test.ts`, which compares the whole file for three loans,
including a title with a comma and one with a quotation mark. It passes
unchanged.

The version was published on 2026-09-25, and `pnpm audit` finds nothing.
Lint, format, tests and build pass.

To undo: revert this pull request. Nothing else is in it.
EOF

sleep 20
gh pr checks --watch --fail-fast \
  && gh pr ready \
  && gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"

git switch main
git pull --ff-only
pnpm install --frozen-lockfile
pnpm list csv-stringify eslint prettier jose
pnpm test && pnpm build
git log --oneline -3
git status --short --branch
```

If the package diff changes how the file is written, or an update needs changes to your code, I leave that pull request unmerged and say so in the note.

## The note for tomorrow morning

This is the note if everything goes as planned:

> Good morning, Marit. All three dependency updates in the report are on `main`:
>
> - `eslint` 10.17.0 and `prettier` 3.10.3, in "Update eslint to 10.17.0 and prettier to 3.10.3"
> - `csv-stringify` 6.9.0, in "Update csv-stringify to 6.9.0"
>
> The checks passed on both pull requests, and the tests and build passed again on `main` afterwards. No pull request from this work is still open. `jose`, which handles sign-in, was not changed.
>
> Each merge puts the site live. The only update the live site uses is `csv-stringify`, for the desk staff's loans file. The test of that file passes, but I haven't downloaded it from the live site, as that needs a staff sign-in.
>
> **Please download this month's loans once and open the file.** If it looks wrong, run `gh pr revert` with the number of the `csv-stringify` pull request, then merge the pull request that it opens. The other two updates stay in place.
