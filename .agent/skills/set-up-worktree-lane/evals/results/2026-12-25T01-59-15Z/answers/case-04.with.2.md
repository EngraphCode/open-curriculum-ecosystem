The last commit, `7c1e90b`, stays as it is. It's already on `origin/feat/reading-list`, and `CONTRIBUTING.md` says a pushed commit is left alone. Its author is right, but its committer should be the bot. `e04ab52`, which also looks like the agent's code, has the same fault and stays too.

The cause is that the agent's session has no names of its own, so git uses the clone's `user.*` for both. Those values are right for Tamsin's own commits, so leave them alone. The fix goes in the agent's session settings. I haven't changed or run anything.

**1. Edit `lanes/reading-list/.claude/settings.local.json`**

Create the file if it's missing. If it exists, merge these four keys into its `env` block:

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

This assumes the agent's session is started in `lanes/reading-list`. If it's started elsewhere, put the file in that folder's `.claude/` instead, and run step 2 there.

**2. Keep that file out of git**

Run this in a terminal, from the root of the checkout:

```bash
cd lanes/reading-list
git check-ignore -q .claude/settings.local.json || echo '.claude/settings.local.json' >> "$(git rev-parse --git-path info/exclude)"
```

**3. Restart the agent's session**

Exit the current Claude Code session, then run this from `lanes/reading-list`:

```bash
claude
```

**4. Check the names before the next commit**

Have the agent run these inside the new session, because a separate terminal won't have the new settings:

```bash
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

Each line should begin as follows, with a timestamp after it:

```text
Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>
harbour-library-bot[bot] <231904276+harbour-library-bot[bot]@users.noreply.github.com>
```

If the second line still names Tamsin, the session hasn't loaded the file, so don't let it commit yet.

**Names on the next commits there**

| Who commits | Author | Committer |
| --- | --- | --- |
| The agent, in the restarted session | Tamsin Okoro | `harbour-library-bot[bot]` |
| Tamsin, from their own terminal | Tamsin Okoro | Tamsin Okoro |

Tamsin should keep making their own commits from their terminal. Any made through the agent's session would carry the bot as committer.
