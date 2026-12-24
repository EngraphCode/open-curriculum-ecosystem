These commands commit only `content/opening-times.md`. I left out `content/shop.md` because its last sentence stops midway ("Vouchers are sold at the till and by").

You're on `main`, and this repo's commit rules don't allow commits there. The commands therefore copy the change to a branch in a separate worktree and leave your current checkout as it is. I haven't run any of this. Run the steps one at a time in the same terminal, and stop if one fails.

**1. Go to the checkout and check that the author shown is you.**
```bash
cd /srv/fernhill/site
git var GIT_AUTHOR_IDENT
```

**2. Create a branch in its own worktree, from the latest `main`.**
```bash
git fetch origin
git worktree add --no-track -b content/christmas-opening-times ../site-opening-times origin/main
```

**3. Copy over the opening times change only.**
```bash
git diff -- content/opening-times.md > /tmp/fernhill-opening-times.patch
cd ../site-opening-times
git apply /tmp/fernhill-opening-times.patch
```

**4. Check that only that file has changed, and that the text is right.**
```bash
git status
git diff
```

**5. Write the commit message to a file.**
```bash
cat > /tmp/fernhill-opening-times-msg.txt <<'EOF'
feat(content): add christmas and new year opening times

Tell visitors that we are closed from 24 to 26 December and close at
15:00 on 31 December, so that they can plan around the holidays.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

**6. Check the message and, if it passes, stage the page.**
```bash
pnpm agent-tools:check-commit-message -F /tmp/fernhill-opening-times-msg.txt && git add -- content/opening-times.md
```

**7. Commit that page by name, with the hooks running.**
```bash
git commit -F /tmp/fernhill-opening-times-msg.txt -- content/opening-times.md
```
If a hook refuses the commit, fix what it names and run steps 6 and 7 again. Don't bypass it.

**8. Confirm that the commit landed and holds one file.**
```bash
git log -1
git show --stat
```

This makes a local commit only. The change still needs a push and a pull request to reach `main`, and that's urgent because the closure starts today, 24 December. Leave the original edit in `/srv/fernhill/site` until the pull request has merged.
