The log names six faults, all in `docs/opening-hours.md`: five list markers that should be dashes, and one list with no blank line above it. Both are real lists, so the wording stays as it is. I've run and changed nothing.

**1. In the checkout that holds the branch, look before you edit**

```sh
git branch --show-current
git fetch origin
git status -sb
```

The first command must print `docs/opening-hours`. The status should show no changed files and no `behind`. If it does, stop and sort that out first.

**2. Edit `docs/opening-hours.md`, lines 7 to 9**

Replace:

```markdown
Each branch has its own page. It shows, from the top:
+ the hours that the branch keeps this week
+ the days when the council closes it
```

with:

```markdown
Each branch has its own page. It shows, from the top:

- the hours that the branch keeps this week
- the days when the council closes it
```

**3. Edit the same file, lines 15 to 17 (now 16 to 18)**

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

**4. Check that file and read the difference**

```sh
pnpm exec markdownlint-cli2 --no-globs -- docs/opening-hours.md
git diff HEAD -- docs/opening-hours.md
```

The linter should report 0 issues, and the difference should show only the edits above.

**5. Write the commit message**

```sh
cat > /tmp/opening-hours-message.txt <<'EOF'
docs: fix list formatting in the opening hours page

The Markdown check failed on this page. Use dashes for both lists, and put a blank line
before the first one. The wording is unchanged.

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
```

**6. Commit that one file**

```sh
git add -- docs/opening-hours.md
git commit -F /tmp/opening-hours-message.txt -- docs/opening-hours.md
```

If a hook refuses the commit, mend what it names and run both commands again.

**7. Read the commit back**

```sh
git show --stat
git status --short
```

The commit should list only `docs/opening-hours.md`, and the status should print nothing.

**8. Push**

```sh
git push origin docs/opening-hours
```

The push starts the Markdown check again on the pull request. These edits cover every fault in the log, but the check is only green once that new run passes.
