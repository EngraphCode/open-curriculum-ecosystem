The wrong name is the **committer** on `7c1e90b`. An agent made that commit, so `CONTRIBUTING.md` wants Tamsin Okoro as author and the bot as committer, but it has Tamsin as both. The likely cause is that the agent's session had no Git identity of its own, so Git used the clone's `user.*`.

That `user.*` is correct for Tamsin's own commits, so leave it alone. The fix belongs in the Claude Code settings for this worktree.

**1. From the repository root, go to the worktree and make sure Git ignores the local settings file**

```bash
cd lanes/reading-list
git check-ignore -q .claude/settings.local.json || echo '.claude/settings.local.json' >> "$(git rev-parse --git-path info/exclude)"
```

**2. Edit `lanes/reading-list/.claude/settings.local.json`**

Create the file with this content. If it already exists, merge these four keys into its `env` block and keep everything else.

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

**3. Exit the agent's current session, then start it again from the worktree**

```bash
claude
```

**4. Before the next commit, have the agent run these inside that new session**

```bash
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

The first should start with `Tamsin Okoro <20417733+…>` and the second with `harbour-library-bot[bot] <231904276+…>`, each followed by a timestamp. In Tamsin's ordinary terminal, both will show Tamsin, which is correct there.

**Leave the existing commits alone.** `7c1e90b` is already pushed, and `CONTRIBUTING.md` says pushed commits stay as they are, so don't amend or force-push. `e04ab52` also has Tamsin as committer, and the same applies.

**The next commit the agent makes from the restarted session will carry:**
- **Author:** `Tamsin Okoro`
- **Committer:** `harbour-library-bot[bot]`

If Tamsin commits there from an ordinary terminal instead, both will be `Tamsin Okoro`, as the rules require. I worked this out from the copied files and haven't run any of it, so step 4 is the actual check.
