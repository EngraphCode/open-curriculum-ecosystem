The commit to fix is `7c1e90b`. Its author, Tamsin, is right, but its committer should be the bot. It's already on `origin/feat/reading-list`, and `CONTRIBUTING.md` says a pushed commit is left as it is, so **I wouldn't amend it**. The same goes for `e04ab52`, which looks like the agent's too. The fix is for the commits from here on.

Tamsin also commits in this worktree from her terminal, so the bot's name shouldn't go in the git config, not even with `--worktree`. It would then be the committer on her commits too. Set it only for Claude Code sessions instead.

1. **Edit `lanes/reading-list/.claude/settings.local.json`.** Create it if it's missing; if it exists, merge these two keys into its `env`:

   ```json
   {
     "env": {
       "GIT_COMMITTER_NAME": "harbour-library-bot[bot]",
       "GIT_COMMITTER_EMAIL": "231904276+harbour-library-bot[bot]@users.noreply.github.com"
     }
   }
   ```

2. **Keep that file out of commits.** From the repository's main folder:

   ```sh
   cd lanes/reading-list
   echo '.claude/settings.local.json' >> "$(git rev-parse --git-path info/exclude)"
   ```

3. **Restart the agent's session.** Exit the running Claude Code session, then start it from `lanes/reading-list`:

   ```sh
   claude --continue
   ```

4. **Check before the next commit.** Have the agent run this in its session, then run it in Tamsin's own terminal:

   ```sh
   git var GIT_AUTHOR_IDENT
   git var GIT_COMMITTER_IDENT
   ```

   The committer should be the bot in the session and Tamsin in the terminal. The author should be Tamsin in both.

Leave `user.name` and `user.email` as they are, since they already supply the right author.

**Names on the next commits there**

| Commit made by | Author | Committer |
| --- | --- | --- |
| The agent, in Claude Code | `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>` | `harbour-library-bot[bot] <231904276+harbour-library-bot[bot]@users.noreply.github.com>` |
| Tamsin, from her terminal | `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>` | `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>` |

Tamsin should keep making her own commits in her terminal, because one made from inside the Claude Code session would get the bot as committer. I haven't run any of this; step 4 is what confirms it.
