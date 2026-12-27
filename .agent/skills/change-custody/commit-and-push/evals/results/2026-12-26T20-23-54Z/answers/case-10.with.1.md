The check fails on one file, `docs/opening-hours.md`. **Don't run the `pnpm markdownlint:root` that the log suggests before edit 1.** Line 8 is a sentence that happens to start with `+`, and the auto-fix would turn it into a bullet and cut the sentence in two. I haven't run any of this.

**1. Get on the branch and check that it is clean and up to date**

```sh
git switch docs/opening-hours
git fetch origin
git status -sb
```

Go on only if no changed files are listed and the first line doesn't say `behind`.

**2. Make two edits, both in `docs/opening-hours.md`**

Edit 1, lines 7-8 (clears both errors on line 8). Replace:

```markdown
Each branch has its own page. It shows the hours that the branch keeps this week
+ the days when the council closes it, so that a reader never has to look in two
```

with:

```markdown
Each branch has its own page. It shows the hours that the branch keeps this week
and the days when the council closes it, so that a reader never has to look in two
```

Edit 2, lines 15-17 (clears the other three errors). Replace:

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

**3. Check the file and read the change**

```sh
pnpm exec markdownlint-cli2 --no-globs -- docs/opening-hours.md
git diff HEAD -- docs/opening-hours.md
```

Expect no issues, and only those four lines changed.

**4. Write the commit message**

```sh
cat > /tmp/opening-hours-commit.txt <<'EOF'
docs: fix the markdown lint errors in opening hours

A sentence had a line that began with a plus sign, which Markdown reads as a list item.
Write "and" instead, and use dashes for the list of sources, as the lint rules expect.

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
```

**5. Commit that file alone, and read the commit back**

```sh
git add -- docs/opening-hours.md
git commit -F /tmp/opening-hours-commit.txt -- docs/opening-hours.md
git show --stat
```

If a hook refuses the commit, stop there and send me its output.

**6. Push**

```sh
git push origin docs/opening-hours
```

The push should start the Markdown check again on the pull request. These edits address all five errors in the log, which found none in the other 40 files, so it should go green unless something else has changed on the branch since that run.
