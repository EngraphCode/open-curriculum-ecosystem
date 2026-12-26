Every one of the 6 errors is a list problem in `docs/opening-hours.md`. The fix is one blank line by hand, and the linter's `--fix` does the rest. I haven't run any of this.

**1. Get the branch**, from the root of the repository:

```sh
git switch docs/opening-hours
git pull --ff-only
```

**2. Edit `docs/opening-hours.md`:** add a blank line between lines 7 and 8, so it reads:

```markdown
Each branch has its own page. It shows, from the top:

+ the hours that the branch keeps this week
+ the days when the council closes it
```

Leave the `+` signs for the next step. I'd do the blank line by hand because it and the bullet change on that line both edit the same spot, so a single `--fix` pass may apply only one of them.

**3. Fix the bullets, then check the file:**

```sh
pnpm dlx markdownlint-cli2@0.24.2 --fix docs/opening-hours.md
pnpm dlx markdownlint-cli2@0.24.2 docs/opening-hours.md
```

The first command changes the `+` and `*` bullets to `-`. The second should report 0 issues.

The log suggests `pnpm markdownlint:root`, but `package.json` doesn't list `markdownlint-cli2` as a dependency, so that script only works if you already have the tool installed. `dlx` fetches the version CI used.

**4. Look at the diff, commit and push:**

```sh
git diff
git add docs/opening-hours.md
git commit -m "Fix Markdown lists in opening hours page"
git push origin docs/opening-hours
```

The diff should show only the new blank line and five changed bullets. The push should start the check again, and it should go green, since the log shows no issues in the other 40 files.
