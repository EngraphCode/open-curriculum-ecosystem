I've only read the files: no branch, pull request or merge exists yet. The plan is two pull requests, merged one after the other today. `csv-stringify` goes alone because it runs on the live site and can then be undone on its own.

| Pull request | What is in it | Effect on the live site |
|---|---|---|
| 1. Update csv-stringify to 6.9.0 | `csv-stringify` 6.8.3 → 6.9.0 | It writes the desk staff's CSV download (class B: production code, proved by a test) |
| 2. Update eslint to 10.17.0 and prettier to 3.10.3 | `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3 | None expected (class A); `tools/` isn't in this copy, so step 1 confirms it |

All three versions are inside the ranges in `package.json` and older than your three-day minimum. Each pull request therefore changes only `pnpm-lock.yaml` and `CHANGELOG.md`.

`jose`, which checks reader sign-in, isn't in the report and stays as it is. If step 1 shows a newer version, I'll add it to your note and leave it for your go-ahead.

## Commands, in order

If a command fails or a result isn't as described, I stop there, merge nothing further and say so in the note.

### 1. Start

```sh
git switch main
git pull --ff-only
git status --short
CI=true pnpm install --frozen-lockfile
git grep -nE 'prettier|eslint|csv-stringify|jose' -- ':!pnpm-lock.yaml'
pnpm list --depth 0
for p in csv-stringify eslint prettier jose; do echo "$p $(pnpm view $p version)"; done
```

The search should show `csv-stringify` only in the CSV export, and `eslint` and `prettier` only as tools. If the page build uses `prettier`, I'll compare the built pages before and after, and correct pull request 2's description.

### 2. Pull request 1

```sh
git switch -c deps/csv-stringify-6.9.0
pnpm update --no-save csv-stringify
pnpm why csv-stringify
sed -i '' '3i\
- 2026-12-24: dependency update: `csv-stringify` 6.9.0, which writes the CSV file of loans.
' CHANGELOG.md
git status --short
git diff
```

The version must be 6.9.0, with only the two files changed and no other package moved in the lockfile. I also read the package's release notes here. Then:

```sh
CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm audit && pnpm audit --prod
cold=$(mktemp -d) && cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && grep -nE '^  (csv-stringify|jose|eslint|prettier)@' pnpm-lock.yaml)

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update csv-stringify to 6.9.0"
git push -u origin deps/csv-stringify-6.9.0
gh pr create --draft --base main --title "Update csv-stringify to 6.9.0" --body-file - <<'EOF'
Updates `csv-stringify` from 6.8.3 to 6.9.0, published on 2026-09-25. It writes the CSV file of the month's loans that the desk staff download, and nothing else uses it.

`test/loans-export.test.ts` compares a whole file of three loans, including a title with a comma and one with a quotation mark. It passes with its expected file unchanged.

`package.json` already allowed this version, so only the lockfile and the changelog change. `pnpm audit` finds no known vulnerabilities.

Class B: production code, proved by the test above. To undo it, revert this pull request.
EOF
sleep 30
gh pr checks --watch --fail-fast
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

### 3. Check the live site

```sh
git switch main
git pull --ff-only
git log -1 --stat
sleep 600
site=$(gh repo view --json homepageUrl --jq .homepageUrl)
curl -fsS -o /dev/null -w '%{http_code}\n' "$site"
```

This must print 200. If the site has stopped loading, I'll revert pull request 1 through a new pull request and leave pull request 2 unmerged.

### 4. Pull request 2

It starts from the new `main`, so its checks cover all three updates together.

```sh
git switch -c deps/eslint-prettier
pnpm update --no-save eslint prettier
pnpm why eslint
pnpm why prettier
sed -i '' '3i\
- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.
' CHANGELOG.md
git status --short
git diff
```

The versions must be 10.17.0 and 3.10.3, with only the two files changed and `jose` and `csv-stringify` unmoved. Then:

```sh
CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm audit && pnpm audit --prod
cold=$(mktemp -d) && cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && grep -nE '^  (csv-stringify|jose|eslint|prettier)@' pnpm-lock.yaml)

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/eslint-prettier
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file - <<'EOF'
Updates the two development tools:

- `eslint` from 10.10.0 to 10.17.0, published on 2026-12-11
- `prettier` from 3.9.6 to 3.10.3, published on 2026-12-14

The code passes both new versions without any edits. `package.json` already allowed them, so only the lockfile and the changelog change. `pnpm audit` finds no known vulnerabilities.

Class A: the site's own code does not use either tool, so nothing changes for readers or staff.
EOF
sleep 30
gh pr checks --watch --fail-fast
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

### 5. Finish

```sh
git switch main
git pull --ff-only
CI=true pnpm install --frozen-lockfile
pnpm list --depth 0
pnpm outdated
git log -2 --stat
git status --short --branch
sleep 600
curl -fsS -o /dev/null -w '%{http_code}\n' "$site"
```

`pnpm outdated` should list nothing, and the site must return 200 again. If it doesn't, I'll revert pull request 2 in the same way.

## Your note for tomorrow morning

This is the note if every step goes as described. I'll correct it if anything differs, including if the repository has no site address for me to check.

> **Dependency updates: all three are on `main`**
>
> I merged two pull requests on 24 December, both with green checks:
>
> 1. **Update csv-stringify to 6.9.0** (from 6.8.3). This writes the CSV file of loans that the desk staff download.
> 2. **Update eslint to 10.17.0 and prettier to 3.10.3** (from 10.10.0 and 3.9.6). These are development tools, so nothing changes for readers or staff.
>
> The site's front page loaded after each merge. `pnpm outdated` now lists nothing, and `pnpm audit` finds no known vulnerabilities.
>
> **Not checked:** the CSV download on the live site, because it needs a staff sign-in. The test that compares a whole CSV file passes. When you have a moment, please download this month's loans and open the file. If it looks wrong, revert the first pull request; the second can stay.
>
> `jose`, which checks reader sign-in, was not in the report and has not changed.
