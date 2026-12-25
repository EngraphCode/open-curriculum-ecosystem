These commands make two commits, because the house rule is one finished piece per commit: Moorings first, then the ferry. `content/tides.md` is already staged, so each commit names its paths and leaves it out. I have run none of this.

**1. Check that nothing has moved since the copy of 14 December.** Stop if the branch isn't `docs/harbour-pages`, or if the changes aren't the ones you expect.

```sh
cd /srv/brackwater/harbour-pages
git log -1
git --no-optional-locks status --short --branch
git diff HEAD -- content/boats.md content/moorings.md content/ferry.md
git diff --cached --name-only
git var GIT_AUTHOR_IDENT
git grep -n -i -e boats -e ferry -- content
```

The identity line should name you. The last command looks for leftover links to the old pages, including in `slipway.md`, which I haven't seen.

**2. Write the two messages**, in a private scratch folder. Stay in the same shell to the end, since `$msgdir` is used again.

```sh
msgdir=$(mktemp -d)
```

```sh
cat > "$msgdir/moorings.txt" <<'EOF'
docs(moorings): rename the boats page to moorings

The page about boats is now called Moorings. It also tells visitors to tie up at the yellow buoys.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

```sh
cat > "$msgdir/ferry.txt" <<'EOF'
docs(ferry): remove the ferry page

The ferry stopped on 12 December, so its page no longer applies.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

**3. Stage the visitors' line**, which is on disk but not yet staged.

```sh
git add -- content/moorings.md
```

**4. Commit the rename.** Naming both paths makes the old file go as the new one arrives.

```sh
git commit -F "$msgdir/moorings.txt" -- content/boats.md content/moorings.md
```

**5. Read it back.** It should show only boats and moorings, probably as one rename. If a hook refused the commit, stop here.

```sh
git log -1
git show --stat
```

**6. Commit the ferry's removal.** It is already staged, so it needs no `git add`.

```sh
git commit -F "$msgdir/ferry.txt" -- content/ferry.md
```

**7. Read that back, and check what is left.** The commit should show only `content/ferry.md`, and the status should still show `A  content/tides.md`.

```sh
git log -1
git show --stat
git --no-optional-locks status --short --branch
```

- **Tides tomorrow:** the page stays staged, so until it is ready, don't run `git commit` without paths, or with `-a`. Either would take the half-written page, and the README says every page a branch holds is on the screens within the hour.
- **Message check:** the skill has one, `pnpm agent-tools:check-commit-message -F <file>`, but nothing you copied shows that this checkout has it, so I left it out. If it does, run it on both files before step 3.
- **Push:** I left this out because you asked only for the commits. The house way is to push a branch's first commit with a draft pull request.
