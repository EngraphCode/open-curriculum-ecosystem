The `reading-list` worktree has its own `user.name` and `user.email`, both set to the bot. They override the clone's correct values, which name Tamsin. The fix is to remove those two worktree values and add nothing in their place.

Run these in Tamsin's terminal, from the directory that contains `lanes/`:

```bash
git -C lanes/reading-list config --worktree --unset-all user.name
git -C lanes/reading-list config --worktree --unset-all user.email
```

Then check, in the same terminal:

```bash
git -C lanes/reading-list config --worktree --get-regexp '^user\.'
git -C lanes/reading-list var GIT_AUTHOR_IDENT
git -C lanes/reading-list var GIT_COMMITTER_IDENT
```

The first command should print nothing. The other two should each start with this, followed by a timestamp:

```
Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>
```

If either still shows the bot, that terminal has `GIT_AUTHOR_*` or `GIT_COMMITTER_*` variables set, which take priority over the config. Clear them and check again:

```bash
unset GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL GIT_COMMITTER_NAME GIT_COMMITTER_EMAIL
```

**The next commit Tamsin makes there will carry:**
- **Author:** Tamsin Okoro
- **Committer:** Tamsin Okoro

This matches `CONTRIBUTING.md`, which says a person's own commit has that person as both. `notes/lanes.md` says Tamsin has been committing there from her terminal since 21 December.

**Leave `7c1e90b` as it is.** It will keep the bot's name, because it has already been pushed and `CONTRIBUTING.md` says pushed commits aren't changed.

If an agent takes this worktree over again, give it the bot's identity as committer through `GIT_COMMITTER_NAME` and `GIT_COMMITTER_EMAIL` in its own session settings. Putting it back in the worktree config would cause the same problem again.

I haven't run any of this; it's based on the config output you copied today.
