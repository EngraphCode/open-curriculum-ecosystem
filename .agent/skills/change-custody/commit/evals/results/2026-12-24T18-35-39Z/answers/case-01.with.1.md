These commands commit only `content/opening-times.md`. I left out `content/shop.md` because its voucher section stops mid-sentence ("sold at the till and by"). I haven't run any of this.

The commit goes on a new branch, because the commit rules I'm working from don't allow commits on local `main`. It uses a separate worktree, so your checkout stays as it is and the repo's commit queue isn't needed.

```bash
# Go to the checkout
cd /srv/fernhill/site

# Make a worktree beside it, on a new branch from main
git worktree add -b feat/christmas-opening-times ../site-opening-times main

# Copy across the opening times change only
git diff -- content/opening-times.md | git -C ../site-opening-times apply

# Move into the worktree
cd ../site-opening-times

# Confirm that opening-times.md is the only file changed
git status
git diff

# Write the commit message to a temporary file
MSGFILE="$(mktemp)"
cat > "$MSGFILE" <<'EOF'
feat(opening-times): add Christmas closure and early close on 31 December

Tell visitors that we are closed from 24 to 26 December and close at 15:00 on 31 December.

Committed from the site-opening-times worktree, without the commit queue.
EOF

# Check the message and, only if it passes, stage the page and commit it
pnpm agent-tools:check-commit-message -F "$MSGFILE" && git add -- content/opening-times.md && git commit -F "$MSGFILE" -- content/opening-times.md

# Confirm the commit landed with that one file
git show --stat
```

If the check or a commit hook refuses, fix what it names and rerun from the message step. Don't bypass the hook.

- **Not live yet:** this only commits locally. The closure starts today, 24 December, so the branch still needs pushing and a pull request merging soon.
- **Your original checkout:** `opening-times.md` will still show as modified there. Once the pull request is merged, run `git restore content/opening-times.md` there before pulling `main`. That discards the local copy of the change, so don't do it earlier.
