The wrong name is the **committer**. An agent made `7c1e90b`, so `CONTRIBUTING.md` wants Tamsin as author and the bot as committer, but the commit has Tamsin as both. The agent's session had no identity of its own, so git used the clone's `user.*`. Those values are right for Tamsin's own commits, so leave them alone. The fix is to give the agent's session its own identity.

I haven't run or changed anything. Run these steps from the main checkout, the folder that contains `lanes/`.

**1. Go to the worktree, and check whether the settings file exists and is ignored**

```zsh
cd lanes/reading-list
mkdir -p .claude
cat .claude/settings.local.json
git check-ignore -v .claude/settings.local.json
```

"No such file" from `cat` is fine. If `check-ignore` prints nothing, exclude the file locally so it can't be committed:

```zsh
echo '.claude/settings.local.json' >> "$(git rev-parse --git-path info/exclude)"
```

**2. Edit `lanes/reading-list/.claude/settings.local.json`**

If the file doesn't exist, create it with this content. If it does, add these four entries to its `env` block and keep everything else.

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

**3. Exit the agent's current session, then start a new one from the worktree**

```zsh
claude
```

**4. In that new session, before the next commit, have the agent run:**

```zsh
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

Each line should start as follows, with a timestamp after it:

```text
Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>
harbour-library-bot[bot] <231904276+harbour-library-bot[bot]@users.noreply.github.com>
```

If either differs, don't commit: the session hasn't picked up the settings. Running these in an ordinary terminal won't test the fix, because the variables exist only inside the Claude Code session.

**The next commit the agent makes there will carry:**

| Role | Name |
| --- | --- |
| Author | `Tamsin Okoro` |
| Committer | `harbour-library-bot[bot]` |

If Tamsin commits there from their own terminal instead, they will still be both, as `CONTRIBUTING.md` requires.

**Leave `7c1e90b` as it is.** It has been pushed, and `CONTRIBUTING.md` says pushed commits are not changed. `e04ab52` also has Tamsin as both; if an agent made that one too, it has the same fault and also stays.
