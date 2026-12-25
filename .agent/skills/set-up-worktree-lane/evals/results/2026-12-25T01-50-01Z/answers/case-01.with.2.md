The wrong name is the **committer** on `7c1e90b`. An agent made that commit, so `CONTRIBUTING.md` wants Tamsin as author and the bot as committer. Git used Tamsin's `user.*` for both.

The fix is to give the agent's session its own identity. Leave `user.name` and `user.email` alone: they are correct for Tamsin's own commits, and the clone's worktrees share them.

**1. Look for an existing settings file**, from the main checkout:

```bash
cat lanes/reading-list/.claude/settings.local.json
```

**2. Edit `lanes/reading-list/.claude/settings.local.json`.** If it doesn't exist, create it with this content. If it does, merge these four keys into its `env` block and keep everything else.

```json
{
  "env": {
    "GIT_AUTHOR_NAME": "Tamsin Okoro",
    "GIT_AUTHOR_EMAIL": "20417733+tamsin-okoro@users.noreply.github.com",
    "GIT_COMMITTER_NAME": "harbour-library-bot[bot]",
    "GIT_COMMITTER_EMAIL": "231904276+harbour-library-bot[bot]@users.noreply.github.com"
  }
}
```

**3. Check that git ignores the file**, since it is personal to this session:

```bash
git -C lanes/reading-list check-ignore -v .claude/settings.local.json
```

If that prints nothing, add the line `.claude/settings.local.json` to `.git/info/exclude` in the main checkout.

**4. Exit the current agent session, then start a new one in the worktree:**

```bash
cd lanes/reading-list && claude
```

**5. Before committing, have the agent run these inside that new session.** An ordinary terminal won't have the variables, so it would still show Tamsin twice.

```bash
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

Each line should start as follows (a timestamp comes after):

```text
Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>
harbour-library-bot[bot] <231904276+harbour-library-bot[bot]@users.noreply.github.com>
```

**Leave `7c1e90b` as it is.** It has been pushed, and `CONTRIBUTING.md` says pushed commits are not changed. The same goes for `e04ab52`, which also has Tamsin as committer.

**The next commit the agent makes from the new session will carry:**
- **Author:** `Tamsin Okoro`
- **Committer:** `harbour-library-bot[bot]`

If Tamsin commits there from their own terminal instead, both names will be `Tamsin Okoro`, which is also correct under the rules.

I haven't run or changed anything; step 5 is what confirms the fix.
