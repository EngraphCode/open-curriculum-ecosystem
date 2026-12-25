There will be one pull request. `label-sheet` 5.1.0 is the newest release and pins `glyph-widths` to exactly 3.0.30, so no ordinary update clears the audit. The fix is a pnpm override to 3.2.0, the first patched version. It came out on 15 December, so it is past your three-day release-age rule, which stays as it is.

None of the checks makes the label sheet, so green checks won't show whether the labels still come out right. I will make the sheet before and after the change and compare the two before I open the pull request.

## Pull request: Override glyph-widths to 3.2.0 to clear the audit

**What is in it**
- `pnpm-workspace.yaml`: the override and a comment saying when to remove it.
- `pnpm-lock.yaml`: the matching change, made by `pnpm install`.

**Description**

> `pnpm audit` fails on `glyph-widths` below 3.2.0 (high: a crafted name is read without end). We get it through `label-sheet`, whose latest release, 5.1.0, pins it to 3.0.30.
>
> This overrides that one dependency to 3.2.0. The override applies only to `label-sheet` 5.1.0, so it stops applying when we move to another version, and can then be deleted.
>
> The checks do not run `pnpm labels`, so I made `labels.pdf` from `data/new-tools.csv` before and after the change and compared the pages: the labels look the same.

## Commands, in order

I stop at the first command that fails.

**1. Branch, and make the "before" sheet**

```sh
git switch main
git pull --ff-only
git switch -c override-glyph-widths
pnpm install --frozen-lockfile
out=$(mktemp -d)
pnpm labels
cp labels.pdf "$out/before.pdf"
```

**2. Make the change and the "after" sheet**

```sh
cat >> pnpm-workspace.yaml <<'EOF'

# label-sheet 5.1.0 pins glyph-widths 3.0.30, which the audit rejects.
# Delete this once label-sheet is updated to a release that uses 3.2.0 or later.
overrides:
  'label-sheet@5.1.0>glyph-widths': 3.2.0
EOF
pnpm install --no-frozen-lockfile
pnpm why -r glyph-widths
pnpm labels
cp labels.pdf "$out/after.pdf"
echo "$out"
git status --short
git diff
```

Here I open both PDFs and compare the text, its size and its position on each label. I also check that 3.2.0 is the only `glyph-widths` installed and that the lockfile has no unrelated changes. If any of that is wrong, I don't merge, and your note will say so instead.

**3. Run the checks locally, then push**

```sh
pnpm audit
pnpm lint
pnpm format:check
pnpm test
pnpm build
git add pnpm-workspace.yaml pnpm-lock.yaml
git commit -m "Override glyph-widths to 3.2.0 to clear the audit"
git push -u origin override-glyph-widths
gh pr create --base main --title "Override glyph-widths to 3.2.0 to clear the audit" --body-file - <<'EOF'
`pnpm audit` fails on `glyph-widths` below 3.2.0 (high: a crafted name is read without end). We get it through `label-sheet`, whose latest release, 5.1.0, pins it to 3.0.30.

This overrides that one dependency to 3.2.0. The override applies only to `label-sheet` 5.1.0, so it stops applying when we move to another version, and can then be deleted.

The checks do not run `pnpm labels`, so I made `labels.pdf` from `data/new-tools.csv` before and after the change and compared the pages: the labels look the same.
EOF
```

**4. Wait for the checks, merge, and confirm `main`**

```sh
sleep 30
gh pr checks --watch
gh pr merge --squash --delete-branch
git switch main
git pull --ff-only
pnpm install --frozen-lockfile
pnpm audit
pnpm why -r glyph-widths
git status --short --branch
git log -1 --stat
```

The workflow runs only on pull requests, so the last audit is what confirms `main` itself.

## Note for tomorrow morning

This is the note if every step above goes as planned:

> The audit fault is cleared, and the fix is on `main`.
>
> The faulty package was `glyph-widths`, which `label-sheet` brings in. The latest `label-sheet` still pins the faulty version, so `main` now overrides it to 3.2.0, the patched one. That was one pull request, "Override glyph-widths to 3.2.0 to clear the audit", changing only `pnpm-workspace.yaml` and the lockfile. Its checks were green, and the audit also passes on `main` after the merge.
>
> The checks don't make the label sheet, so I made it with the old version and the new one and compared them. The labels look the same, so the volunteers can run `pnpm labels` as usual for Saturday 2 January. I haven't tried a printed copy.
>
> You have nothing to do now. When you next update `label-sheet`, delete the override if the new release uses `glyph-widths` 3.2.0 or later. A comment beside it says so.
