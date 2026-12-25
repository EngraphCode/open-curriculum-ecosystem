I've planned two pull requests, and both merge to `main` today. The first holds the development tools. The second holds the one package that runs on the live site, so you can undo it alone. Nothing has been run yet.

All three updates fit the ranges in `package.json`, so only the lockfile and changelog change. All are older than your three-day minimum release age. `jose`, which handles sign-in, isn't in the report and stays as it is.

## Pull request 1: `eslint` and `prettier`

**Branch:** `deps/lint-and-format`
**Contents:** `pnpm-lock.yaml`, `CHANGELOG.md`
**Title:** Update eslint to 10.17.0 and prettier to 3.10.3

**Description** (saved as `$work/tools.md`):

> Updates `eslint` from 10.10.0 to 10.17.0 and `prettier` from 3.9.6 to 3.10.3.
>
> Both are development tools. Nothing in `src/` or `tools/` imports them, so the live site does not change (class A: no production effect).
>
> The ranges in `package.json` already allow these versions, so only the lockfile and changelog change. Lint, format, tests and build pass, and `pnpm audit` finds nothing.

## Pull request 2: `csv-stringify`

**Branch:** `deps/csv-stringify`, started from `main` after the first merge
**Contents:** `pnpm-lock.yaml`, `CHANGELOG.md`
**Title:** Update csv-stringify to 6.9.0

**Description** (saved as `$work/csv.md`):

> Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the loans file that desk staff download, in `src/server/loans-export.ts`, and is used nowhere else.
>
> This runs on the live site (class B: production code). `loans-export.test.ts` compares the whole file and passes. I also made a file with each version, from titles with a comma, quotation marks, a line break, an accent, a leading `=` and no text. The two files are identical, byte for byte.
>
> The range in `package.json` already allows this version, so only the lockfile and changelog change. Lint, format, tests and build pass, and `pnpm audit` finds nothing.
>
> To undo it, revert this pull request.

## Commands, in order

I stop at the first command that fails or gives an unexpected result, and don't merge that pull request.

**Prepare**

```zsh
git switch main
git pull --ff-only
git status --short
pnpm install --frozen-lockfile
work=$(mktemp -d)
# Save the two descriptions above as $work/tools.md and $work/csv.md.

# Expected: no matches in the first, only loans-export.ts in the second.
grep -rnE "prettier|eslint" src tools
grep -rn "csv-stringify" src tools

# Resolve from nothing, to show the updates do not depend on the old lockfile.
mkdir "$work/cold"
cp package.json pnpm-workspace.yaml "$work/cold/"
(cd "$work/cold" && pnpm install --lockfile-only && pnpm audit && pnpm audit --prod)
```

`tools/` isn't in this copy. If the build does import `prettier`, pull request 1 affects the live pages. I would then compare the built pages before and after, and correct its description before merging.

**Pull request 1**

```zsh
git switch -c deps/lint-and-format
pnpm update -r --no-save eslint prettier
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md

# Expected: only the two files; jose and csv-stringify unchanged.
git status --short
git diff
pnpm list eslint prettier jose csv-stringify

CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm audit && pnpm audit --prod

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-and-format
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file "$work/tools.md"
sleep 20
gh pr checks deps/lint-and-format --watch --fail-fast
gh pr ready deps/lint-and-format
gh pr merge deps/lint-and-format --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

**Pull request 2**

```zsh
git switch main
git pull --ff-only
git switch -c deps/csv-stringify
pnpm install --frozen-lockfile

sample() {
  node --input-type=module -e '
    import { loansCsv } from "./src/server/loans-export.ts";
    const titles = ["Plain", "Comma, title", "A \"quoted\" title", "Line\nbreak", "Café", "=1+1", ""];
    process.stdout.write(loansCsv(titles.map((title) => ({ title, borrowed: "2026-12-01", due: "2026-12-22" }))));
  '
}
sample > "$work/before.csv"

pnpm update -r --no-save csv-stringify
sample > "$work/after.csv"
cat "$work/before.csv"
cmp "$work/before.csv" "$work/after.csv"

perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency update: `csv-stringify` 6.9.0.\n/' CHANGELOG.md

# Expected: only the two files; jose unchanged.
git status --short
git diff
pnpm list csv-stringify jose

CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm audit && pnpm audit --prod

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update csv-stringify to 6.9.0"
git push -u origin deps/csv-stringify
gh pr create --draft --base main --title "Update csv-stringify to 6.9.0" --body-file "$work/csv.md"
sleep 20
gh pr checks deps/csv-stringify --watch --fail-fast
gh pr ready deps/csv-stringify
gh pr merge deps/csv-stringify --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

**Confirm what is on `main`**

```zsh
git switch main
git pull --ff-only
git log --oneline -3
pnpm install --frozen-lockfile
pnpm list
pnpm outdated
gh pr list --state open
git status --short --branch
```

## Note for tomorrow morning

This is the note if everything above goes as expected. I would send it only after the last block confirms it.

> Good morning Marit,
>
> All three dependency updates from the report are on `main`, in two pull requests merged on 24 December:
>
> - **Update eslint to 10.17.0 and prettier to 3.10.3:** development tools only, so the site does not change.
> - **Update csv-stringify to 6.9.0:** this writes the loans file that desk staff download. The old and new versions gave identical files in my comparison.
>
> The checks passed on both, and `pnpm audit` finds nothing. `jose`, which handles sign-in, was not changed.
>
> Each merge puts the site live, but I have not checked the live site: its address is not in the folder, and the download needs a staff sign-in. **Please download this month's loans once and open the file.** If it looks wrong, revert the csv-stringify pull request; the other can stay.
>
> Nothing is left open from this work.
