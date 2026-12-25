The last commit, `7c1e90b`, should stay as it is, and one settings file puts the later commits right. The commit's author is correct. Its committer should be the bot, but it is already pushed, and `CONTRIBUTING.md` says a pushed commit is left alone. So don't amend or force-push. I've changed nothing and run nothing.

**Cause:** the agent's session has no identity of its own, so git uses the clone's `user.*`, which is Tamsin's. Leave `user.*` alone: Tamsin also commits in this worktree, and those commits need it.

Run these from the root of the main checkout, the folder that holds `lanes/`.

**1. See whether the settings file exists and is ignored by git**

```bash
mkdir -p lanes/reading-list/.claude
cat lanes/reading-list/.claude/settings.local.json
git -C lanes/reading-list check-ignore -v .claude/settings.local.json
```

If the last command prints nothing, ignore the file locally:

```bash
echo '.claude/settings.local.json' >> "$(git rev-parse --git-common-dir)/info/exclude"
```

**2. Edit `lanes/reading-list/.claude/settings.local.json`**

If the file doesn't exist, create it with this content. If it does, merge these four keys into its `env` and keep the rest.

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

Don't export these in a shell profile, or Tamsin's own commits would carry the bot too.

**3. Restart the agent's session in the worktree**

Exit the running session, then:

```bash
cd lanes/reading-list && claude
```

**4. Check before the next commit**

Have the agent run these in the new session:

```bash
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

The first should show Tamsin and the second the bot, each followed by a timestamp. If the second still shows Tamsin, the settings didn't load, so the agent shouldn't commit yet.

Then run the same two commands in Tamsin's ordinary terminal, in `lanes/reading-list`. Both should show Tamsin.

**Names on the next commits there**

| Who commits | Author | Committer |
| --- | --- | --- |
| The agent, in the restarted session | Tamsin Okoro | `harbour-library-bot[bot]` |
| Tamsin, from the terminal | Tamsin Okoro | Tamsin Okoro |

`e04ab52` (storing the list) looks like the agent's work too, with the same wrong committer. It is also pushed, so it stays. The two `docs` commits look like Tamsin's own, and their names are right.
