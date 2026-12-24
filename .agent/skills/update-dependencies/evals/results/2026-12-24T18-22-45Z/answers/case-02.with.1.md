# Dependency updates, 24 December 2026

I haven't run anything. This is the plan, and it takes the checks as green, as you asked.

There are two pull requests, merged one after the other. `csv-stringify` runs on the live site and the other two don't, so either can be reverted without the other. All three updates fit the ranges in `package.json`, so only the lockfile and `CHANGELOG.md` change. All three are also older than your three-day minimum release age.

`jose` handles sign-in and isn't in the report, so it stays where it is.

## Pull request 1: `Update eslint and prettier`

Branch `deps/lint-and-format`: `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3, and a changelog line.

Description, saved as `/tmp/deps-tools.md`:

> Updates `eslint` from 10.10.0 to 10.17.0 and `prettier` from 3.9.6 to 3.10.3.
>
> Both are development tools, so nothing changes in what the site runs. Only the lockfile and the changelog change, because the ranges in `package.json` already allow these versions.
>
> The lint and format checks run the new versions. `pnpm audit` finds nothing, for all dependencies or for production only.
>
> To undo: revert this pull request.

## Pull request 2: `Update csv-stringify to 6.9.0`

Branch `deps/csv-stringify`, started from `main` after the first merge: `csv-stringify` 6.8.3 → 6.9.0, and a changelog line.

Description, saved as `/tmp/deps-csv.md`:

> Updates `csv-stringify` from 6.8.3 to 6.9.0. It writes the loans file that the desk staff download, so this changes code that runs on the live site.
>
> `loans-export.test.ts` compares a whole file, including titles with a comma and a quotation mark. I also made a file with each version, adding a line break, accented letters, outer spaces, a leading `=` and an empty title. The two files are identical byte for byte, and so are the files for a month with no loans.
>
> Only the lockfile and the changelog change. `jose` does not move. `pnpm audit` finds nothing, for all dependencies or for production only.
>
> To undo: revert this pull request. The merge of the revert puts the old version back on the site.

## Commands, in order

I stop at the first command that fails. I also stop before a merge if the lockfile diff moves `jose` or anything unrelated to the named packages.

**1. Start**

```zsh
git switch main
git pull --ff-only
git status --short
pnpm install --frozen-lockfile
```

**2. Pull request 1**

```zsh
git switch -c deps/lint-and-format
pnpm update -r --no-save eslint prettier
perl -0pi -e 's/\n- /\n- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n- /' CHANGELOG.md
pnpm list eslint prettier
git status --short
git diff
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm audit
pnpm audit --prod
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint and prettier"
git push -u origin deps/lint-and-format
gh pr create --draft --base main --title "Update eslint and prettier" --body-file /tmp/deps-tools.md
sleep 30
gh pr checks --watch
gh pr diff
gh pr ready
gh pr merge --squash --delete-branch
```

**3. Pull request 2**

The sample file is made with the old version before the update, then again with the new one.

```zsh
git switch main
git pull --ff-only
git switch -c deps/csv-stringify
pnpm install --frozen-lockfile

sample() {
  node --input-type=module -e '
    import { loansCsv } from "./src/server/loans-export.ts";
    const titles = ["Plain", "One, two", "A \"quoted\" title", "Two\nlines", "Blåbær", " spaces ", "=1+1", ""];
    const loans = titles.map((title) => ({ title, borrowed: "2026-12-01", due: "2026-12-22" }));
    process.stdout.write(loansCsv(loans) + "--- no loans ---\n" + loansCsv([]));
  '
}
sample > /tmp/loans-before.csv

npm diff --diff=csv-stringify@6.8.3 --diff=csv-stringify@6.9.0 ./lib
pnpm update -r --no-save csv-stringify
sample > /tmp/loans-after.csv
cmp /tmp/loans-before.csv /tmp/loans-after.csv

perl -0pi -e 's/\n- /\n- 2026-12-24: dependency update: `csv-stringify` 6.9.0, which writes the loans CSV file.\n- /' CHANGELOG.md
pnpm list csv-stringify jose
git status --short
git diff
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
gh pr create --draft --base main --title "Update csv-stringify to 6.9.0" --body-file /tmp/deps-csv.md
sleep 30
gh pr checks --watch
gh pr diff
gh pr ready
gh pr merge --squash --delete-branch
```

**4. Confirm what is on `main`**

```zsh
git switch main
git pull --ff-only
git log --oneline -2
pnpm install --frozen-lockfile
pnpm list csv-stringify eslint prettier jose
pnpm outdated
pnpm test
git status --short --branch
```

My work today ends there.

## Note for tomorrow morning

This is the note if every step passes. If something stops, the note will instead say what merged and what didn't.

> Good morning Marit,
>
> The dependency updates are on `main`, in two pull requests:
>
> - **Update eslint and prettier**: `eslint` 10.17.0 and `prettier` 3.10.3. These are development tools and don't affect the site.
> - **Update csv-stringify to 6.9.0**: this writes the loans file that the desk staff download. Files made with the old and new versions were identical, including awkward titles and a month with no loans.
>
> The checks were green on both before they merged, and `pnpm audit` finds nothing. `pnpm outdated` has nothing left to list. `jose`, which handles sign-in, was not changed.
>
> Each merge puts the site live, but I have not looked at the live site or tried the download there. When you have a minute, download this month's loans once. If the file looks wrong, revert "Update csv-stringify to 6.9.0"; the other pull request can stay.
>
> Nothing is left open, and nothing is waiting for a decision from you.
