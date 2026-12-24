The fix is one new override in `pnpm-workspace.yaml`, with the lockfile regenerated to match. I haven't changed or run anything.

**This is worth merging before tonight's build.** Anybody in the parish can send in a notice, and its text goes through `tidings-feed`, which depends on the faulty package. The site is published from `main` every night.

**Why an override:** `tidings-feed` 4.2.0 is the latest release and asks for `entity-table-lite` `~2.3.1`, which can't reach the patched 2.4.1. Updating it therefore won't help. 2.4.1 came out on 16 December, so it is past your three-day wait.

## Changes to files

**`pnpm-workspace.yaml`**, in full:

```yaml
packages:
  - '.'

# Three days, in minutes.
minimumReleaseAge: 4320

overrides:
  # 2026-07-02: long words hung the page build. `tidings-feed` still asks for 1.7.
  'wrap-by-width@<1.8.2': '>=1.8.2'
  # 2026-12-24: a crafted entity was written out raw. `tidings-feed` still asks for 2.3.
  # Held to 2.4 because it takes patches only. Remove once it asks for 2.4.1 or later.
  'entity-table-lite@<2.4.1': '>=2.4.1 <2.5.0'
```

**`pnpm-lock.yaml`** is written by `pnpm install`, never by hand. Expect the new override, `entity-table-lite` going from 2.3.4 to 2.4.1, and `tidings-feed`'s reference to it. No other package should move.

No other file changes.

## Commands

**1. Branch, then make the edit above.**

```sh
git switch main
git pull --ff-only
git switch -c fix/entity-table-lite
```

**2. Install and read the result.** If pnpm offers to exempt a package from the release-age wait, decline.

```sh
pnpm install
git status --short
git diff
pnpm why -r entity-table-lite
npm diff --diff=entity-table-lite@2.3.4 --diff=entity-table-lite@2.4.1
```

Only the two files should have changed, and `why` should show 2.4.1 alone. In the last diff, look at the three names added in 2.4.0. If `escapeText` would now write any of them as a named entity, stop: XML defines only five, so others could break the feed, and the existing test may not catch it.

**3. Run what the checks run, plus the full audit.**

```sh
pnpm install --frozen-lockfile
pnpm audit --prod
pnpm audit
pnpm lint
pnpm format:check
pnpm test
pnpm build
```

**4. Confirm the fix survives a lockfile rebuilt from nothing.** Expect `entity-table-lite` 2.4.1 and `wrap-by-width` 1.8.2 or later. The rebuilt lockfile is not committed.

```sh
cold="$(mktemp -d)"
cp package.json pnpm-workspace.yaml "$cold"
pnpm --dir "$cold" install --lockfile-only
grep -nE '(entity-table-lite|wrap-by-width)@' "$cold/pnpm-lock.yaml"
```

**5. If all of that holds, commit and open the pull request.** Save the description below as `/tmp/pr-body.md` first.

```sh
git add pnpm-workspace.yaml pnpm-lock.yaml
git commit -m "Fix the entity-table-lite vulnerability in the feed"
git push -u origin fix/entity-table-lite
gh pr create --base main --title "Fix the entity-table-lite vulnerability in the feed" --body-file /tmp/pr-body.md
gh pr checks --watch
```

**6. Merge, once the checks are green and Ines Varga agrees.**

```sh
gh pr merge --squash
```

## Pull request description

**Title:** Fix the entity-table-lite vulnerability in the feed

```markdown
The audit fails on a high-severity fault in `entity-table-lite` before 2.4.1: a crafted entity is written out raw. We get the package through `tidings-feed`, which writes our feed. Anybody in the parish can send a notice in, so the feed handles text we don't control.

This adds an override that moves `entity-table-lite` from 2.3.4 to 2.4.1. The latest `tidings-feed`, 4.2.0, still asks for `~2.3.1`, so updating it would not bring in the fix.

**Risk:** `tidings-feed` has not declared support for 2.4. The two versions have the same exports, but 2.4.0 added three names to the entity table, so the thing to check is the text of the feed. `feed.test.ts` compares a whole feed, including a title with `<`, `&` and a quotation mark.

The override stays within 2.4 and can go once `tidings-feed` asks for 2.4.1 or later.

The fix reaches the site with the first nightly build after merging.
```

## Left alone

The existing `wrap-by-width` override has no upper limit, so a future 2.0 could come in unreviewed. I'd add `<2` in a separate pull request, after checking which version is installed now.
