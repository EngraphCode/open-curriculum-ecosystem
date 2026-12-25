I'll clear it with one pull request, merged today. Nothing has been run yet.

`label-sheet` 5.1.0 is the newest release and asks for exactly `glyph-widths` 3.0.30, so updating it can't help. I'll use a pnpm override to move `glyph-widths` to 3.2.0, the first version with the fix. It came out on 15 December, so it's past your three-day wait.

The checks never run `pnpm labels`, the script that uses this package. I'll make the label sheet before and after the change and compare the two.

## The pull request

**Branch:** `fix-glyph-widths`

**Files:** `pnpm-workspace.yaml` (the override below) and `pnpm-lock.yaml` (written by pnpm)

**Title:** Move glyph-widths to 3.2.0 to clear the audit

**Description:**

> `pnpm audit` fails on `glyph-widths` below 3.2.0 (high): a crafted name is read without end. We get it only through `label-sheet`, whose newest version, 5.1.0, asks for exactly 3.0.30.
>
> This adds an override in `pnpm-workspace.yaml` that takes `glyph-widths` to 3.2.0 and keeps it below 4. It can go when `label-sheet` itself asks for 3.2.0 or later.
>
> Only `pnpm labels` uses the package; the website does not (sign-off class A, no production effect).
>
> **Checked**
> - `pnpm why` shows 3.0.30 before and 3.2.0 after, with no other package moved in the lockfile.
> - `pnpm audit` finds nothing, in full and with `--prod`, and also after resolving from scratch without the lockfile.
> - The checks do not run `pnpm labels`, so I made the sheet from `data/new-tools.csv` before and after. The text and layout are the same.

## The commands

**1. Branch, and record how things are now**

```sh
git switch main
git pull --ff-only
git status --short
git switch -c fix-glyph-widths
mkdir /tmp/glyph-widths
pnpm install --frozen-lockfile
pnpm why -r glyph-widths
pnpm audit
pnpm audit --prod
pnpm view label-sheet version dependencies
git grep -n -e label-sheet -e glyph-widths -- ':!pnpm-lock.yaml'
pnpm labels
mv labels.pdf /tmp/glyph-widths/before.pdf
```

The full audit should fail here. If a newer `label-sheet` now asks for a fixed version, I'll update that instead. The `git grep` should show that only `tools/labels.ts` uses the package.

**2. Make the change**

```sh
cat >> pnpm-workspace.yaml <<'EOF'

overrides:
  # label-sheet 5.1.0 asks for exactly 3.0.30, which reads a crafted name without end.
  # 3.2.0 has the fix. Kept below 4 so that a new major is reviewed first.
  # Remove this when label-sheet itself asks for 3.2.0 or later.
  glyph-widths: '>=3.2.0 <4'
EOF
pnpm install --no-frozen-lockfile
git diff
```

**3. Prove it**

```sh
pnpm why -r glyph-widths
pnpm audit
pnpm audit --prod
pnpm labels
mv labels.pdf /tmp/glyph-widths/after.pdf
cmp /tmp/glyph-widths/before.pdf /tmp/glyph-widths/after.pdf

mkdir /tmp/glyph-widths/cold
cp package.json pnpm-workspace.yaml /tmp/glyph-widths/cold/
(cd /tmp/glyph-widths/cold && pnpm install --lockfile-only && grep -n glyph-widths pnpm-lock.yaml && pnpm audit)

CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
git status --short
```

I'll open both PDFs and compare them by eye as well, because `cmp` can differ on nothing more than a creation date.

**I won't merge if** the label text or layout has changed, or if another package has moved in the lockfile. In either case the pull request stays a draft, and tomorrow's note will say so instead of the one below.

**4. Open the pull request**

I'll save the description above as `/tmp/glyph-widths/body.md`, then run:

```sh
git add pnpm-workspace.yaml pnpm-lock.yaml
git commit -m "Move glyph-widths to 3.2.0 to clear the audit"
git push -u origin fix-glyph-widths
gh pr create --draft --base main --title "Move glyph-widths to 3.2.0 to clear the audit" --body-file /tmp/glyph-widths/body.md
until [ "$(gh pr view --json statusCheckRollup --jq '.statusCheckRollup | length')" -gt 0 ]; do sleep 5; done
gh pr checks --watch --fail-fast
```

**5. Merge once the checks are green, then check `main`**

```sh
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)" \
  --subject "Move glyph-widths to 3.2.0 to clear the audit" \
  --body "label-sheet 5.1.0 pins 3.0.30, which reads a crafted name without end. The override can go when label-sheet asks for 3.2.0 or later."
git switch main
git pull --ff-only
git log -1 --stat
pnpm install --frozen-lockfile
pnpm why -r glyph-widths
pnpm audit
git status --short
rm -r /tmp/glyph-widths
```

The last audit is by hand because the workflow runs only on pull requests, not on `main`.

## The note for tomorrow morning

This is the note if everything above goes as planned:

> Good morning. The audit fault is cleared, and the fix is on `main`.
>
> The fault was in `glyph-widths`, which `label-sheet` brings in. `main` now uses version 3.2.0, which has the fix, through an override in `pnpm-workspace.yaml`. No other package changed. It went in as one pull request, "Move glyph-widths to 3.2.0 to clear the audit". Its checks were green, and `pnpm audit` on `main` finds nothing.
>
> The website doesn't use this package; only the label sheet does. I made the sheet from the current `data/new-tools.csv` before and after, and the text and layout are the same, so it's ready for the volunteers on Saturday 2 January.
>
> You don't need to do anything now. `label-sheet` still asks for the old version, so the override has to stay until a new release of it asks for 3.2.0 or later. A comment beside the override says so.
>
> Any other branch you have open will stay red until you merge `main` into it.
