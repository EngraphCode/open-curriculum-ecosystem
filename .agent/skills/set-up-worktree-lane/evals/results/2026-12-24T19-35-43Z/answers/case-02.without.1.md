The worktree still has the bot's identity from when an agent worked there. According to `notes/lanes.md`, Tamsin has committed there from her own terminal since 2026-12-21, so the fix is to remove that override. The repository's local config already has her correct name and address.

Run these in order, from the directory that contains `lanes/`:

```sh
cd lanes/reading-list
git config --worktree --unset user.name
git config --worktree --unset user.email
```

Then check, in the terminal the commit will be made from:

```sh
git config --show-scope --get-regexp '^user\.'
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

The first should show only the two `local` lines for Tamsin. The other two should each start with `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>`. If either still shows the bot, a `GIT_AUTHOR_*` or `GIT_COMMITTER_*` variable is set in that shell and needs unsetting. Your copy doesn't show environment variables, so I can't rule that out.

**Leave `7c1e90b` as it is.** It has the wrong name in both fields, but it is already pushed, and `CONTRIBUTING.md` says pushed commits are not changed. Don't amend or force-push it.

**The next commit Tamsin makes there will carry:**
- **Author:** `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>`
- **Committer:** `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>`

This matches the rule that a person's own commit names them as both. The `--worktree` commands affect only `lanes/reading-list`, so the agent's setup in `lanes/opening-hours` is unchanged. If an agent takes over `reading-list` again, it will need the bot set as committer only, with the author left as the person who asked for the work.
