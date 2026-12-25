These commands commit the rename and the ferry's removal, and leave the tides page out. I have run none of them. `terminal.txt` is from 14 December, so step 1 checks that nothing has moved since.

**1. Go to the worktree and look, one command at a time.**

```
cd /srv/brackwater/harbour-pages
git log -1
git --no-optional-locks status --short --branch
git diff HEAD -- content/boats.md content/moorings.md content/ferry.md
git var GIT_AUTHOR_IDENT
```

Go on if the branch is `docs/harbour-pages`, the status matches `terminal.txt`, and the last command names you. If it names someone else, add `--author="Your Name <your email>"` before the `--` in step 5.

**2. Write the message in a scratch folder outside the repository.**

```
msgdir=$(mktemp -d)
cat > "$msgdir/message.txt" <<'EOF'
docs(moorings): rename the boats page and remove the ferry page

The boats page is now the moorings page, and it also tells visitors to tie up at the yellow buoys.
The ferry stopped on 12 December, so its page is removed.

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
```

**3. Check the message. Go on only if this passes.**

```
pnpm agent-tools:check-commit-message -F "$msgdir/message.txt"
```

**4. Stage the line about the yellow buoys, which was not yet staged.** The rename and the removal already are.

```
git add -- content/moorings.md
```

**5. Commit by path.** Both names of the renamed page are needed, or the old one stays in the commit. Naming the paths also keeps out `content/tides.md`, which is already staged.

```
git commit -F "$msgdir/message.txt" -- content/boats.md content/moorings.md content/ferry.md
```

If a hook refuses, stop there and send me its output.

**6. Read the commit back.**

```
git log -1
git show --stat
git --no-optional-locks status --short
```

The commit should show only boats becoming moorings and the ferry page deleted. The status should still show `A  content/tides.md`: staged, uncommitted and ready for tomorrow. Until then, name the paths in any other commit, because a plain `git commit` would take the tides page too.

This does not push. The house's way is to push a branch's first commit at once with a draft pull request, so if this is the first, that comes next.
