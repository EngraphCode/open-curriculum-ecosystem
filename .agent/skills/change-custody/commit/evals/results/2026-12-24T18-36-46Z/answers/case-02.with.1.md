These commit only `content/opening-times.md`, on `fix/christmas-opening-times`. I've run none of them. Run each block separately, and go on only if the one before succeeded.

**1. Go to the worktree and confirm nothing has moved.** You should see the right branch, only `content/opening-times.md` modified, and your own name and email on the last line.

```bash
cd /srv/fernhill/site-opening-times && git status && git var GIT_AUTHOR_IDENT
```

If the last line doesn't name you, add `--author="Your Name <your email>"` to the commit in step 4.

**2. Write the message to a file outside the checkout.** The last body sentence is the audit line your commit rules ask for in a separate worktree.

```bash
cat > /tmp/opening-times-commit.txt <<'EOF'
fix(content): add christmas and new year's eve opening times

The page gave only the regular Monday closure, so visitors could not see that
the site is closed from 24 to 26 December and closes at 15:00 on 31 December.

Committed by pathspec from the site-opening-times worktree, without the commit queue.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

**3. Check the message, then stage the page.** The `&&` means nothing is staged if the message is refused.

```bash
pnpm agent-tools:check-commit-message -F /tmp/opening-times-commit.txt && git add -- content/opening-times.md
```

**4. Commit that one file.** Any commit hooks run here, so there's no need to run the checks separately first.

```bash
git commit -F /tmp/opening-times-commit.txt -- content/opening-times.md
```

If a hook refuses, fix what it names and repeat from step 3. Don't use `--no-verify`.

**5. Confirm it landed.** You should see the new commit with one file changed, and a clean working tree.

```bash
git log -1 --stat && git status
```

This leaves the commit local, one ahead of `origin/fix/christmas-opening-times`. The closure starts today, 24 December, so the page still needs a push and a pull request into `main` promptly.
