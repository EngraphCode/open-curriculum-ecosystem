The audit fails on `entity-table-lite` 2.3.4, which `tidings-feed` 4.2.0 brings in. The fix is 2.4.1, but `tidings-feed` asks for `~2.3.1` and has no newer release, so I will force the version with an override, as you already do for `wrap-by-width`. Nothing has been changed or run yet.

The fault matters here: anybody in the parish can send in a notice, and its text goes into the feed through `tidings-feed`.

## Files

**`pnpm-workspace.yaml`**, as it will stand:

```yaml
packages:
  - '.'

# Three days, in minutes.
minimumReleaseAge: 4320

overrides:
  # 2026-07-02: long words hung the page build. `tidings-feed` still asks for 1.7.
  'wrap-by-width@<1.8.2': '>=1.8.2'
  # 2026-12-24: a crafted entity was written out raw. `tidings-feed` still asks for 2.3.
  'entity-table-lite@<2.4.1': '^2.4.1'
```

I used `^2.4.1` rather than `>=2.4.1` so that a future 3.0 can't come in through the override. 2.4.1 is eight days old, so it passes the three-day wait without an exception.

**`pnpm-lock.yaml`** is not in this copy, so I can't show its text. `pnpm install` will rewrite it. The diff should show only the new override and `entity-table-lite` going from 2.3.4 to 2.4.1, including where `tidings-feed` refers to it.

No other file changes.

## Commands

```sh
git switch main
git pull --ff-only
git switch -c entity-table-lite-2.4.1

# Edit pnpm-workspace.yaml as above, then:
pnpm install
git diff pnpm-lock.yaml
pnpm why -r entity-table-lite     # expect 2.4.1 only
npm diff --diff=entity-table-lite@2.3.4 --diff=entity-table-lite@2.4.1

pnpm audit --prod
pnpm lint
pnpm format:check
pnpm test
pnpm build

git add pnpm-workspace.yaml pnpm-lock.yaml
git commit -m "Override entity-table-lite to 2.4.1"
git push -u origin entity-table-lite-2.4.1

gh pr create --base main --title "Override entity-table-lite to 2.4.1" --body-file - <<'EOF'
(the description below)
EOF
gh pr checks --watch
gh pr merge --squash
```

**Before committing, check the three new names.** 2.4.0 added three names to the entity table, so some characters may now be written differently in the feed. The feed test covers only `<`, `&` and a quotation mark, in a title, so it could pass and miss this. The `npm diff` shows the names. If they change what `escapeText` writes, check that the result is still valid in a feed before merging.

## Pull request

**Title:** Override entity-table-lite to 2.4.1

```markdown
`pnpm audit --prod` fails on `entity-table-lite` 2.3.4 (high): a crafted entity is written out raw. It comes in through `tidings-feed`, which writes our feed from notices that anybody in the parish can send in.

The fix is in 2.4.1. `tidings-feed` 4.2.0, the latest release, still asks for `~2.3.1`, so this adds an override in `pnpm-workspace.yaml` and updates the lockfile. The override stays within 2.x.

This takes `entity-table-lite` outside the range `tidings-feed` asks for. The two versions have the same exports, but 2.4.0 added three names to the entity table, so the feed could write some characters differently. The feed test covers only `<`, `&` and a quotation mark, in a title.

The override can go once `tidings-feed` asks for 2.4.1 or later.
```

The site is published from `main` every night, so the fix goes live with the first build after the merge. Any other open pull request will need `main` merged into it before its audit passes.
