The log shows five errors, all in `docs/opening-hours.md`. Two of them come from line 8, where a `+` meaning "and" landed at the start of a line and is read as a bullet. Fix that one by hand: `pnpm markdownlint:root`, which the log suggests, would keep it as a list item and break the sentence in two.

Run everything from the repository root.

**1. Get the branch**

```bash
git switch docs/opening-hours
git pull --ff-only
```

**2. Edit `docs/opening-hours.md`, line 8** (clears MD004 and MD032)

Replace:

```markdown
+ the days when the council closes it, so that a reader never has to look in two
```

with:

```markdown
and the days when the council closes it, so that a reader never has to look in two
```

**3. Edit `docs/opening-hours.md`, lines 15 to 17** (clears the other three MD004 errors)

Replace:

```markdown
* The weekly hours are in `data/hours.json`, one entry for each branch.
* The closing days are in `data/closures.json`, which the council sends each month.
* A late opening is entered by hand, by the branch itself.
```

with:

```markdown
- The weekly hours are in `data/hours.json`, one entry for each branch.
- The closing days are in `data/closures.json`, which the council sends each month.
- A late opening is entered by hand, by the branch itself.
```

`package.json` needs no change.

**4. Check the diff, commit and push**

```bash
git diff -- docs/opening-hours.md
git add docs/opening-hours.md
git commit -m "docs: fix Markdown lint errors in opening hours" -- docs/opening-hours.md
git push origin docs/opening-hours
```

The diff should show exactly four changed lines: 8, 15, 16 and 17. The push should start the Markdown check again on the pull request.

I haven't applied these edits or run the linter. They cover every error in the log, but the green result has to come from the new check run.
