The last commit, `7c1e90b`, should have the bot as its committer. It's already pushed, and `CONTRIBUTING.md` says pushed commits are left as they are, so **don't amend it**. The fix only affects new commits. `e04ab52` appears to have the same fault and stays too.

Tamsin also commits from this worktree, so changing the worktree's git config would put the bot on her commits as well. Set the committer only for Claude Code sessions instead.

**1. In a terminal, from the main checkout's root** (assuming `lanes/` sits there):

```sh
cd lanes/reading-list
mkdir -p .claude
echo '.claude/settings.local.json' >> "$(git rev-parse --git-path info/exclude)"
```

The last line keeps the settings file out of commits.

**2. Edit `lanes/reading-list/.claude/settings.local.json`.** Create it with this content, or if it already exists, merge in these two `env` entries:

```json
{
  "env": {
    "GIT_COMMITTER_NAME": "harbour-library-bot[bot]",
    "GIT_COMMITTER_EMAIL": "231904276+harbour-library-bot[bot]@users.noreply.github.com"
  }
}
```

Leave `user.name` and `user.email` alone, as they correctly supply Tamsin as the author.

**3. Restart the agent's session from that worktree**, so it picks up the setting. Exit the current session, then run this in `lanes/reading-list`:

```sh
claude --continue
```

**4. Check before the next commit.** Run these once in Tamsin's terminal, and have the agent run them in its session:

```sh
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

Ignoring the timestamps at the end, the names should match this table.

**Names on the next commits there**

| Commit made by | Author | Committer |
| --- | --- | --- |
| The agent, in Claude Code | `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>` | `harbour-library-bot[bot] <231904276+harbour-library-bot[bot]@users.noreply.github.com>` |
| Tamsin, from her terminal | `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>` | `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>` |

This relies on two things:
- **Where the agent starts:** its sessions must start in `lanes/reading-list`, because one started elsewhere may not load this file.
- **Where Tamsin commits:** she should keep using her own terminal, because a commit made inside the Claude Code session, even with `!`, would carry the bot as committer.

I haven't run any of this; it's based on the copied files.
