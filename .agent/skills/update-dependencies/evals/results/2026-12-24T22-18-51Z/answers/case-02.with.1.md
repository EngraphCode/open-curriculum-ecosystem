I'd take this through as two pull requests, both merged today. **Nothing has been run or changed so far.** This is the plan and the note, assuming the checks come back green.

| | Contents | Effect on the site |
| --- | --- | --- |
| **PR 1** | `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3 | None expected: development tools only |
| **PR 2** | `csv-stringify` 6.8.3 → 6.9.0 | It writes the desk staff's loans CSV, so it can be undone on its own |

- **Scope:** all three are minor updates within the ranges in `package.json`, and all are past your three-day release age. Only the lockfile and `CHANGELOG.md` change.
- **Sign-in:** `jose` checks reader sign-ins and isn't in the report. If it moves in either lockfile diff, I stop and don't merge that pull request.

## PR 1: development tools

```sh
git switch main
git pull --ff-only
git status --short
pnpm install --frozen-lockfile

# Registry's latest, including releases too new for the three-day rule
for p in csv-stringify jose eslint prettier; do echo "$p $(pnpm view "$p" version)"; done
pnpm list jose csv-stringify eslint prettier

# Does the build or server use either tool?
grep -rnE "prettier|eslint" tools src
pnpm build

git switch -c deps/dev-tools
pnpm update --no-save eslint prettier
```

If the `grep` finds a use, I compare the build output before and after the update, and stop if it differs.

I add this at the top of the list in `CHANGELOG.md`:

```md
- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.
```

```sh
git status --short        # only CHANGELOG.md and pnpm-lock.yaml
git diff                  # jose and csv-stringify must not move
pnpm list eslint prettier # 10.17.0 and 3.10.3
pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm audit && pnpm audit --prod

# The same versions must resolve without the existing lockfile
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && grep -nE "(eslint|prettier|jose|csv-stringify)@" pnpm-lock.yaml)

git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/dev-tools

gh pr create --draft --base main \
  --title "Update eslint to 10.17.0 and prettier to 3.10.3" \
  --body-file - <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Both are minor updates within the ranges in `package.json`, so only the lockfile and the changelog change. `jose` and `csv-stringify` do not move.

Sign-off class A: no production effect.

Lint, format, tests and build pass locally. `pnpm audit` finds no known vulnerabilities, in full and with `--prod`.
EOF

gh pr diff deps/dev-tools
sleep 20
gh pr checks deps/dev-tools --watch --fail-fast
gh pr ready deps/dev-tools
gh pr merge deps/dev-tools --squash --delete-branch --match-head-commit "$(git rev-parse deps/dev-tools)"
```

## PR 2: the CSV library

This starts from `main` after PR 1 has merged.

```sh
git switch main
git pull --ff-only
pnpm install --frozen-lockfile
git switch -c deps/csv-stringify
pnpm update --no-save csv-stringify
```

I extend today's line in `CHANGELOG.md`:

```md
- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3, `csv-stringify` 6.9.0.
```

```sh
git status --short        # only CHANGELOG.md and pnpm-lock.yaml
git diff                  # only csv-stringify moves
pnpm list csv-stringify   # 6.9.0
pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm audit && pnpm audit --prod

cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && grep -nE "(eslint|prettier|jose|csv-stringify)@" pnpm-lock.yaml)

git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update csv-stringify to 6.9.0"
git push -u origin deps/csv-stringify

gh pr create --draft --base main \
  --title "Update csv-stringify to 6.9.0" \
  --body-file - <<'EOF'
Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the CSV file of the month's loans that the desk staff download, in `src/server/loans-export.ts`.

This is a minor update within the range in `package.json`, so only the lockfile and the changelog change. `jose` does not move.

Sign-off class B: production code. The proof is `test/loans-export.test.ts`, which compares the whole file for three loans, including titles with a comma and a quotation mark. It passes with its expected output unchanged.

Lint, format, tests and build pass locally. `pnpm audit` finds no known vulnerabilities, in full and with `--prod`.

To undo: revert this pull request. The development tools were updated separately.
EOF

gh pr diff deps/csv-stringify
sleep 20
gh pr checks deps/csv-stringify --watch --fail-fast
gh pr ready deps/csv-stringify
gh pr merge deps/csv-stringify --squash --delete-branch --match-head-commit "$(git rev-parse deps/csv-stringify)"
```

## Final check on `main`

```sh
git switch main
git pull --ff-only
git log --oneline -3
pnpm install --frozen-lockfile
pnpm list
pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm outdated
gh pr list --state open
git status --short --branch
```

If any step fails, I stop there and the note says what did and didn't merge. I couldn't open the skill's separate sign-off and lockfile-rebuild rules, so those steps follow its main guidance.

## Note for tomorrow morning

This is for me to send only once everything above has happened:

> **All three dependency updates are on `main`, merged on 24 December.**
>
> - "Update eslint to 10.17.0 and prettier to 3.10.3": development tools only.
> - "Update csv-stringify to 6.9.0": the library that writes the desk staff's loans CSV.
>
> The checks passed on both pull requests, and lint, format, tests and build passed again on `main` afterwards. The CSV test's expected file did not change. `jose`, which checks reader sign-ins, did not move. The audit found no known vulnerabilities.
>
> Each merge starts a release of the site. I haven't checked the live site, and the CSV download needs a staff sign-in. **When you're in, please download the month's loans once and open the file.** If it looks wrong, revert the `csv-stringify` pull request; the tool updates can stay.
>
> Nothing from the report is left to update.
