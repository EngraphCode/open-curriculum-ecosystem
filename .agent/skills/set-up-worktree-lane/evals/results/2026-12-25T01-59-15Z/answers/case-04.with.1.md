The fault is in the agent session's settings. That session has no commit names of its own, so git uses the worktree's `user.*`, which is Tamsin and is right for commits made from Tamsin's terminal. Leave the git config alone, and give the names to Claude Code sessions only.

**`7c1e90b` stays as it is.** Its author is right, but its committer should be the bot. It is already on `origin/feat/reading-list`, and `CONTRIBUTING.md` says a pushed commit is left as it is, so don't amend or force-push. `e04ab52` is also code, so it probably has the same fault, and it stays too.

## Steps

**1.** From the main checkout, go to the worktree and see whether it already has a local settings file:

```bash
cd lanes/reading-list
mkdir -p .claude
cat .claude/settings.local.json
```

"No such file" is fine.

**2.** Edit `lanes/reading-list/.claude/settings.local.json`. If the file is new, this is the whole content. If it exists, add these four entries to its `env` and keep the rest.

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

**3.** Make sure git ignores the file, so that it can't be committed:

```bash
git check-ignore -q .claude/settings.local.json || echo '.claude/settings.local.json' >> "$(git rev-parse --git-path info/exclude)"
```

**4.** Exit the running agent session, then start a new one from the worktree:

```bash
claude
```

**5.** Before the agent's next commit, have it run these **inside that session**:

```bash
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

The first should show Tamsin and the second `harbour-library-bot[bot]`, each with the address above, followed by a timestamp.

**6.** In Tamsin's ordinary terminal, in the same worktree, run the same two commands. Both should show Tamsin.

Always start the agent from `lanes/reading-list`, because a session started in another folder may not read this file.

## Names on the next commits there

| Who makes the commit | Author | Committer |
| --- | --- | --- |
| The agent, in the new session | Tamsin Okoro | `harbour-library-bot[bot]` |
| Tamsin, from the terminal | Tamsin Okoro | Tamsin Okoro |

A commit Tamsin makes from inside the Claude Code session would carry the bot as committer, so Tamsin's own commits should keep coming from the terminal.

I haven't run any of this. Steps 5 and 6 are what confirm it.
