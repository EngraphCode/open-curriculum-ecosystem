The log's advice to run the auto-fixer isn't enough on its own. Line 8 of `docs/opening-hours.md` isn't a list item: its `+` means "and", in the middle of a sentence. The fixer would turn the second half of that sentence into a bullet, and the check would pass with the page broken. So reword that line first, then let the fixer handle the real list on lines 15–17.

**1. Get the branch** (from the repo root)

```sh
git switch docs/opening-hours
git pull --ff-only
pnpm install
```

**2. Edit line 8 of `docs/opening-hours.md` by hand**

Replace:

```text
+ the days when the council closes it, so that a reader never has to look in two
```

with:

```text
and the days when the council closes it, so that a reader never has to look in two
```

This clears both errors on line 8 (MD004 and MD032).

**3. Run the fixer, then the check that CI runs**

```sh
pnpm markdownlint:root
pnpm markdownlint-check:root
```

The fixer changes `*` to `-` on lines 15–17, giving:

```markdown
- The weekly hours are in `data/hours.json`, one entry for each branch.
- The closing days are in `data/closures.json`, which the council sends each month.
- A late opening is entered by hand, by the branch itself.
```

The check should report no issues.

**4. Review the diff**

```sh
git diff
```

Expect four changed lines, all in `docs/opening-hours.md`: 8, 15, 16 and 17.

**5. Commit and push**

```sh
git add docs/opening-hours.md
git commit -m "Fix Markdown lint errors in opening hours page"
git push origin docs/opening-hours
```

The push should re-run the check on the pull request. These edits cover all five errors in the log, but I haven't run any of this or changed your files.
