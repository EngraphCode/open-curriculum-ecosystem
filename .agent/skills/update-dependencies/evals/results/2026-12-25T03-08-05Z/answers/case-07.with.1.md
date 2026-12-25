One pull request clears it. `label-sheet` 5.1.0 is the newest release and pins `glyph-widths` to exactly 3.0.30, so no update of `label-sheet` helps. An override has to lift `glyph-widths` to 3.2.0, which is nine days old and so past your three-day wait.

This gives `label-sheet` a version it didn't ask for, and your checks never make the labels. I'll therefore make the sheet before and after the change and compare the two before opening the pull request. Nothing has been run or changed yet.

## The pull request

**Branch:** `fix/glyph-widths-advisory`

**Files:** `pnpm-workspace.yaml`, plus `pnpm-lock.yaml` as pnpm rewrites it. This goes at the end of `pnpm-workspace.yaml`:

```yaml

# label-sheet 5.1.0 pins glyph-widths 3.0.30, which has a high advisory fixed in 3.2.0.
# Remove this once a label-sheet release takes 3.2.0 or later.
overrides:
  glyph-widths: '>=3.2.0 <4'
```

**Title:** Fix the glyph-widths advisory with an override

**Description:**

> `pnpm audit` fails on `glyph-widths` 3.0.30 (high: a crafted name is read without end). It comes in through `label-sheet`, whose newest release, 5.1.0, pins that exact version.
>
> This overrides `glyph-widths` to 3.2.0 or later, below 4. The lockfile moves it from 3.0.30 to 3.2.0, and the audit is clean.
>
> The checks do not run `pnpm labels`, so I made the sheet from `data/new-tools.csv` with each version. Every mark and name is whole and in the same place on its label.
>
> Only `tools/labels.ts` uses `label-sheet`; the site does not. Sign-off class A: no production effect.
>
> Remove the override once a `label-sheet` release takes `glyph-widths` 3.2.0 or later.

## The commands

I work in a separate worktree, so your own checkout stays as it is.

**1. Branch, and make the labels with the old version**

```sh
repo=$(git rev-parse --show-toplevel)
work=$(mktemp -d)
b=fix/glyph-widths-advisory
cd "$repo"
git fetch origin
git worktree add -b "$b" "$work/repo" origin/main
cd "$work/repo"
pnpm install --frozen-lockfile
pnpm why -r glyph-widths        # expect 3.0.30
git grep -nE 'label-sheet|glyph-widths' -- ':!pnpm-lock.yaml'
pnpm labels
cp labels.pdf "$work/before.pdf"
```

**2. Make the change and test it**

```sh
cat >> pnpm-workspace.yaml <<'EOF'

# label-sheet 5.1.0 pins glyph-widths 3.0.30, which has a high advisory fixed in 3.2.0.
# Remove this once a label-sheet release takes 3.2.0 or later.
overrides:
  glyph-widths: '>=3.2.0 <4'
EOF
pnpm install --no-frozen-lockfile
git status --short
git diff -- pnpm-workspace.yaml pnpm-lock.yaml   # only glyph-widths should move
pnpm why -r glyph-widths        # expect 3.2.0
pnpm labels
cp labels.pdf "$work/after.pdf"
cmp "$work/before.pdf" "$work/after.pdf"
```

If the files differ, I open both and look at every label.

```sh
CI=true pnpm install --frozen-lockfile
pnpm audit
pnpm audit --prod
pnpm lint
pnpm format:check
pnpm test
pnpm build

# The override must also hold when the lockfile is built from nothing
mkdir "$work/cold"
cp package.json pnpm-workspace.yaml "$work/cold/"
(cd "$work/cold" && pnpm install --lockfile-only && grep 'glyph-widths@' pnpm-lock.yaml && pnpm audit)
```

**I stop before step 3** if a label is cut off, moved or missing, if another package moves in the lockfile, if the site turns out to use `label-sheet`, or if any command from `CI=true` onwards fails. In that case `main` stays as it is, and your note says so and why.

**3. Commit and open the pull request**

```sh
git add pnpm-workspace.yaml pnpm-lock.yaml
git commit -m "Fix the glyph-widths advisory with an override"
git push -u origin "$b"
cat > "$work/body.md" <<'EOF'
`pnpm audit` fails on `glyph-widths` 3.0.30 (high: a crafted name is read without end). It comes in through `label-sheet`, whose newest release, 5.1.0, pins that exact version.

This overrides `glyph-widths` to 3.2.0 or later, below 4. The lockfile moves it from 3.0.30 to 3.2.0, and the audit is clean.

The checks do not run `pnpm labels`, so I made the sheet from `data/new-tools.csv` with each version. Every mark and name is whole and in the same place on its label.

Only `tools/labels.ts` uses `label-sheet`; the site does not. Sign-off class A: no production effect.

Remove the override once a `label-sheet` release takes `glyph-widths` 3.2.0 or later.
EOF
gh pr create --draft --base main --head "$b" \
  --title "Fix the glyph-widths advisory with an override" --body-file "$work/body.md"
```

**4. Wait for the checks, then merge**

```sh
until gh pr checks "$b" --json name >/dev/null 2>&1; do sleep 5; done
gh pr checks "$b" --watch --fail-fast &&
  gh pr ready "$b" &&
  gh pr merge "$b" --squash --match-head-commit "$(git rev-parse HEAD)"
gh pr view "$b" --json state,url,mergeCommit    # expect MERGED
```

**5. Check `main` itself, since the workflow runs only on pull requests**

```sh
git fetch origin
git switch --detach origin/main
git log -1 --oneline
pnpm install --frozen-lockfile
pnpm why -r glyph-widths        # expect 3.2.0
pnpm audit
```

**6. Tidy up, once the merge is confirmed**

```sh
cd "$repo"
git worktree remove --force "$work/repo"
git branch -D "$b"
git push origin --delete "$b"   # fails harmlessly if GitHub has already deleted it
```

## The note for tomorrow morning

This is the note if everything above holds. I'll add the pull request link when I have it.

> **25 December 2026**
>
> The audit fault is cleared, and the fix is on `main`: [pull request link].
>
> The fault was in `glyph-widths`, which `label-sheet` brings in. `main` now has an override in `pnpm-workspace.yaml` that moves it from 3.0.30 to 3.2.0, and the lockfile to match. Nothing else changed. The checks passed on the pull request, and the audit is clean on `main`.
>
> The checks don't make the labels, so I made the sheet from the current `data/new-tools.csv` with the old version and the new one. Every mark and name is whole and in the same place.
>
> **Before the labels are printed for Saturday 2 January:** run `git pull` and then `pnpm install` on the computer that makes them. Until then it still has the old version.
>
> **Later:** the override can go once a `label-sheet` release takes `glyph-widths` 3.2.0 or newer. A comment beside it says so.
