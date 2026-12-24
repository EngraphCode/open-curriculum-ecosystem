The check is red because of six list-style errors, all in `docs/opening-hours.md`. The lists use `+` and `*` where the linter wants `-`, and the first list has no blank line before it. I haven't changed or run anything. These steps assume your remote is called `origin`.

**1. Get the branch, from the repo root**

```sh
git switch docs/opening-hours
git pull --ff-only origin docs/opening-hours
```

**2. In `docs/opening-hours.md`, replace lines 7–9**

From:

```markdown
Each branch has its own page. It shows, from the top:
+ the hours that the branch keeps this week
+ the days when the council closes it
```

To (note the new blank line):

```markdown
Each branch has its own page. It shows, from the top:

- the hours that the branch keeps this week
- the days when the council closes it
```

**3. In the same file, replace the list under "Where the hours come from"**

From:

```markdown
* The weekly hours are in `data/hours.json`, one entry for each branch.
* The closing days are in `data/closures.json`, which the council sends each month.
* A late opening is entered by hand, by the branch itself.
```

To:

```markdown
- The weekly hours are in `data/hours.json`, one entry for each branch.
- The closing days are in `data/closures.json`, which the council sends each month.
- A late opening is entered by hand, by the branch itself.
```

**4. Run the same check that failed in CI**

```sh
pnpm markdownlint-check:root
```

Continue once it reports no issues.

**5. Commit only that file and push**

```sh
git add docs/opening-hours.md
git diff --cached
git commit -m "docs: fix list formatting in opening hours" -- docs/opening-hours.md
git push origin docs/opening-hours
```

The diff should show only the five list markers and the added blank line. The push should start the Markdown check again on the pull request, and these edits address all six errors in the log.
