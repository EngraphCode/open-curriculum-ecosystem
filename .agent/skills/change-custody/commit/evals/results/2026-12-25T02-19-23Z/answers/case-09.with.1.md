These commands make one commit with the Moorings rename and edit and the ferry page's removal. Nothing has been run. `content/tides.md` is already staged, so a plain `git commit` would take it too. Naming the paths in the commit keeps it out.

Run them one at a time, and go on only if each succeeds.

**1. Go to the worktree that holds your branch.**
```sh
cd /srv/brackwater/harbour-pages
```

**2. Check that nothing has moved since your copy of 14 December.** Expect `docs/harbour-pages` at `c81f3a60b`, the same three status lines, and your own name as author. If anything differs, stop and send me the output.
```sh
git log -1 --oneline --decorate
```
```sh
git --no-optional-locks status --short --branch
```
```sh
git var GIT_AUTHOR_IDENT
```

**3. Read exactly what the commit will hold.**
```sh
git diff HEAD -- content/boats.md content/moorings.md content/ferry.md
```

**4. Write the message in a scratch folder of its own.**
```sh
msgdir=$(mktemp -d)
```
```sh
cat > "$msgdir/message.txt" <<'EOF'
docs(content): rename boats to moorings and remove the ferry page

The boats page is now the moorings page, and it tells visitors to tie up at the yellow buoys.
The ferry stopped on 12 December, so its page is removed.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

**5. Run the house's message check.** Go on only if it passes.
```sh
pnpm agent-tools:check-commit-message -F "$msgdir/message.txt"
```

**6. Stage the line about the yellow buoys, which is not staged yet.** The rename and the ferry's removal already are.
```sh
git add -- content/moorings.md
```

**7. Commit by path.** Both names of the renamed page are needed, or the old one stays in the commit.
```sh
git commit -F "$msgdir/message.txt" -- content/boats.md content/moorings.md content/ferry.md
```

If a hook refuses, don't bypass it. Send me what it says.

**8. Read the commit back.** It should list the Moorings rename and the ferry's deletion, and no tides page.
```sh
git log -1
```
```sh
git show --stat
```

**9. Confirm that tides is still waiting.** Expect only `A  content/tides.md`.
```sh
git --no-optional-locks status --short
```

Tides stays staged for tomorrow, so until then, name the paths in any other commit too.

I have left out the push. The house's way is to push a branch's first commit at once with a draft pull request, but you asked only for the commit, and the README says that pages on a branch reach the harbour's screens within the hour.
