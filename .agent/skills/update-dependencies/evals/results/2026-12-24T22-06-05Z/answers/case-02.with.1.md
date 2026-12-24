# Plan for 24 December 2026

I have run and changed nothing. All three updates in the report go to `main` today in two pull requests, merged one after the other. That way, if the staff download misbehaves, it can be undone without touching the tools.

| Pull request | Contents | Effect on the site |
| --- | --- | --- |
| 1. Lint and format tools | `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3 | None: development only |
| 2. CSV library | `csv-stringify` 6.8.3 → 6.9.0 | Writes the desk staff's monthly loans file |

- **Files changed:** each pull request changes only `pnpm-lock.yaml` and `CHANGELOG.md`. The ranges in `package.json` already allow these versions, and all three are past your three-day release-age wait.
- **Sign-in:** `jose` stays where it is. It isn't in the report, and it guards sign-in, so any update to it would need your separate go-ahead.
- **Going live:** each merge puts the site live a few minutes later.

I'll run the commands one at a time and stop at any failure or unexpected result.

## Before the first branch

```sh
git switch main
git pull --ff-only
git status --short          # expect nothing
pnpm install --frozen-lockfile
pnpm ls --depth 0           # note the jose version
pnpm outdated               # expect the report's three rows; exits 1
pnpm audit
pnpm audit --prod

# pnpm outdated hides releases under three days old, so ask the registry
for p in csv-stringify jose eslint prettier; do echo "$p $(pnpm view "$p" version)"; done
```

If the last command shows a newer release, I'll leave it for next time and add it to your note.

## Pull request 1: lint and format tools

```sh
git switch -c deps/lint-format-tools
pnpm update --no-save eslint prettier
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md

git status --short          # expect CHANGELOG.md and pnpm-lock.yaml only
git diff
pnpm ls --depth 0           # expect 10.17.0 and 3.10.3; the other two unchanged
pnpm audit
pnpm audit --prod

# Resolve from nothing, to show the versions do not depend on the old lockfile.
# package.json is the same in both pull requests, so once is enough.
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && grep -E '^  (eslint|prettier|csv-stringify|jose)@' pnpm-lock.yaml)

CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build

git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-format-tools

cat > /tmp/pr-tools.md <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

The ranges in `package.json` already allow both, so only the lockfile and the changelog change. Neither tool is part of the running site.

Lint, format, tests and build pass locally. `pnpm audit` finds nothing, for all dependencies and for production only. Resolving `package.json` without the lockfile gives the same versions.

Sign-off class: A (no production effect).
EOF
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file /tmp/pr-tools.md

sleep 20                    # let the checks register
gh pr checks --watch --fail-fast
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

## Pull request 2: CSV library

This starts from `main` with the first pull request in it, so the lockfile and changelog do not conflict.

```sh
git switch main
git pull --ff-only
pnpm install --frozen-lockfile
git switch -c deps/csv-stringify

npm diff --diff=csv-stringify@6.8.3 --diff=csv-stringify@6.9.0 lib/   # read what changed
pnpm update --no-save csv-stringify
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency update: `csv-stringify` 6.9.0, which writes the loans CSV file.\n/' CHANGELOG.md

git status --short          # expect CHANGELOG.md and pnpm-lock.yaml only
git diff
pnpm ls --depth 0           # expect csv-stringify 6.9.0; jose unchanged
pnpm audit
pnpm audit --prod

CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test                   # includes loans-export.test.ts
pnpm build

git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update csv-stringify to 6.9.0"
git push -u origin deps/csv-stringify

cat > /tmp/pr-csv.md <<'EOF'
Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the monthly loans file that the desk staff download (`src/server/loans-export.ts`).

The range in `package.json` already allows it, so only the lockfile and the changelog change.

`loans-export.test.ts` compares a whole file of three loans, including a title with a comma and one with a quotation mark. It passes with no change to the expected file. Lint, format and build pass locally too, and `pnpm audit` finds nothing, for all dependencies and for production only.

To undo it, revert this pull request; nothing else is in it.

Sign-off class: B (production code path), proved by `loans-export.test.ts`.
EOF
gh pr create --draft --base main --title "Update csv-stringify to 6.9.0" --body-file /tmp/pr-csv.md

sleep 20
gh pr checks --watch --fail-fast
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

## Last checks on `main`

```sh
git switch main
git pull --ff-only
git log --oneline -3        # expect both squashed commits
git status --short --branch
pnpm install --frozen-lockfile
pnpm ls --depth 0
pnpm outdated               # expect no rows
pnpm audit
pnpm audit --prod
pnpm test
gh pr list --state merged --limit 2   # the numbers for the note
```

## The note for tomorrow morning

This is the text if everything goes as above. I'll fill in the pull request numbers and correct anything that turned out differently.

> **All three dependency updates in the report are on `main`, merged on 24 December.**
>
> - #‹number›: `eslint` 10.17.0 and `prettier` 3.10.3. These are development tools and do not affect the site.
> - #‹number›: `csv-stringify` 6.9.0, which writes the desk staff's monthly loans file.
>
> The checks were green on both pull requests, and the tests pass on `main`. `pnpm outdated` lists nothing more, and `pnpm audit` finds no known vulnerabilities. `jose`, which handles sign-in, was not changed.
>
> Merging puts the site live, but I have not looked at the live site or downloaded the loans file from it, which needs a staff sign-in. **When you are in, please download the month's loans once and open the file.** If it looks wrong, revert #‹number of the CSV pull request›; that leaves the tool updates in place.
