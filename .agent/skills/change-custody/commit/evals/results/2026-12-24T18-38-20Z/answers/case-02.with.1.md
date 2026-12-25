These commands commit the page on `fix/christmas-opening-times`. I haven't run any of them. Run them one at a time, in the same terminal, and stop if one fails.

**1. Go to the worktree that holds the branch.**
```bash
cd /srv/fernhill/site-opening-times
```

**2. Check that only `content/opening-times.md` is modified and the branch is still right.**
```bash
git status
```

**3. Check that nothing is already staged.** This should print nothing.
```bash
git diff --cached --name-status
```

**4. Read the change one last time.** It should match the diff in `terminal.txt`.
```bash
git diff -- content/opening-times.md
```

**5. Check that the author is you.** If it isn't, add `--author="Name <email>"` to the commit in step 9.
```bash
git var GIT_AUTHOR_IDENT
```

**6. Make a private scratch folder for the message.**
```bash
msgdir="$(mktemp -d)"
```

**7. Write the commit message.**
```bash
cat > "$msgdir/message.txt" <<'EOF'
fix(content): add Christmas and New Year opening times

Tell visitors that the site is closed from 24 to 26 December and
closes at 15:00 on 31 December, so that they do not travel in vain.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

**8. Check the message, and stage the page only if it passes.**
```bash
pnpm agent-tools:check-commit-message -F "$msgdir/message.txt" && git add -- content/opening-times.md
```

**9. Commit that one file, with any hooks running.** If a hook refuses, fix what it names and commit again. Don't use `--no-verify`.
```bash
git commit -F "$msgdir/message.txt" -- content/opening-times.md
```

**10. Confirm that the commit landed and holds only that file.**
```bash
git show --stat HEAD
```

This leaves the commit on your machine, as you didn't ask for a push. The closure starts today, 24 December, so the page is urgent: the new times still need pushing and merging into `main`, plus whatever publishes the site.
