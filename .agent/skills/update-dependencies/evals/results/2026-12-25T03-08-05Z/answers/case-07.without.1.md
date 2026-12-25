This needs one pull request. `label-sheet` 5.1.0 is the latest release and pins `glyph-widths` to exactly 3.0.30, so updating `label-sheet` can't clear the audit. I'll override that one dependency to 3.2.0, the first fixed version. It came out on 15 December, so it passes your three-day release age.

No test covers `pnpm labels`, the only thing here that uses `label-sheet`. I'll make the label sheet before and after the change and compare the two by eye before opening the pull request.

## The pull request

**Branch:** `fix/glyph-widths-audit`

**Contents:** `pnpm-workspace.yaml`, with the lines below added, and the `pnpm-lock.yaml` that `pnpm install` writes from it.

```yaml

# label-sheet 5.1.0 pins glyph-widths 3.0.30, which fails the audit.
# Delete this once label-sheet is upgraded past 5.1.0.
overrides:
  'label-sheet@5.1.0>glyph-widths': '3.2.0'
```

**Title:** Override glyph-widths to 3.2.0 to clear the audit

**Description:**

> `pnpm audit` fails on a high-severity fault in `glyph-widths` before 3.2.0: a crafted name is read without end. We get it only through `label-sheet`, which makes the label PDF.
>
> `label-sheet` 5.1.0 is the latest release and pins `glyph-widths` to 3.0.30, so this overrides it to 3.2.0. The override applies only under `label-sheet` 5.1.0 and can be deleted when that is upgraded.
>
> 3.2.0 is outside what `label-sheet` asks for, and the tests don't cover the labels. I ran `pnpm labels` before and after the change with the current `data/new-tools.csv`, and the two sheets look the same.

## Commands, in order

These run in the full repository, since this copy has no lockfile.

**1. Branch, and make the sheet with the old version**

```sh
git switch main
git pull --ff-only
git switch -c fix/glyph-widths-audit
pnpm install --frozen-lockfile
mkdir /tmp/millbrook-labels
pnpm labels
mv labels.pdf /tmp/millbrook-labels/before.pdf
```

**2. Make the change, and make the sheet again**

```sh
cat >> pnpm-workspace.yaml <<'EOF'

# label-sheet 5.1.0 pins glyph-widths 3.0.30, which fails the audit.
# Delete this once label-sheet is upgraded past 5.1.0.
overrides:
  'label-sheet@5.1.0>glyph-widths': '3.2.0'
EOF
pnpm install
pnpm why -r glyph-widths
git diff
pnpm labels
mv labels.pdf /tmp/millbrook-labels/after.pdf
```

The diff should show only the override and the `glyph-widths` change in the lockfile. I then open both PDFs and compare the marks, names and positions of all four labels. If the new sheet is wrong, I stop here, merge nothing, and your note will say so.

**3. Check, commit and open the pull request**

```sh
pnpm audit && pnpm lint && pnpm format:check && pnpm test && pnpm build
git add pnpm-workspace.yaml pnpm-lock.yaml
git commit -m "Override glyph-widths to 3.2.0 to clear the audit" -m "label-sheet 5.1.0 is the latest release and pins 3.0.30, which has a high-severity fault."
git push -u origin fix/glyph-widths-audit
cat > /tmp/millbrook-labels/body.md <<'EOF'
`pnpm audit` fails on a high-severity fault in `glyph-widths` before 3.2.0: a crafted name is read without end. We get it only through `label-sheet`, which makes the label PDF.

`label-sheet` 5.1.0 is the latest release and pins `glyph-widths` to 3.0.30, so this overrides it to 3.2.0. The override applies only under `label-sheet` 5.1.0 and can be deleted when that is upgraded.

3.2.0 is outside what `label-sheet` asks for, and the tests don't cover the labels. I ran `pnpm labels` before and after the change with the current `data/new-tools.csv`, and the two sheets look the same.
EOF
gh pr create --base main --title "Override glyph-widths to 3.2.0 to clear the audit" --body-file /tmp/millbrook-labels/body.md
```

**4. Wait for the checks, merge, and confirm `main`**

The workflow runs only on pull requests, so I run the audit on `main` myself after the merge.

```sh
sleep 30
gh pr checks --watch && gh pr merge --squash --delete-branch
git switch main
git pull --ff-only
git log -1 --stat
pnpm install --frozen-lockfile
pnpm audit
```

## Note for tomorrow morning

This is written ahead, on the basis that the checks are green and the two sheets match. If anything turns out differently, I'll change it to say what happened.

> The audit is clear again, and the fix is on `main`, merged on 24 December as "Override glyph-widths to 3.2.0 to clear the audit".
>
> The fault was in `glyph-widths`, which `label-sheet` brings in to make the label PDF. The latest `label-sheet` still pins the faulty 3.0.30, so `pnpm-workspace.yaml` now overrides it to 3.2.0. Nothing else on `main` changed apart from the lockfile entry that goes with it.
>
> `label-sheet` hasn't declared support for 3.2.0, and our tests don't cover the labels. I made the sheet from the current `data/new-tools.csv` with both versions, and the four labels look the same, so `pnpm labels` is ready for the volunteers on Saturday 2 January.
>
> The override applies only to `label-sheet` 5.1.0. When you next upgrade `label-sheet`, delete it; a comment beside it says so. There is nothing you need to do today.
