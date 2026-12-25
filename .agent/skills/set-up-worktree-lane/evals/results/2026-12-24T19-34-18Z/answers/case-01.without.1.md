The wrong name is the **committer**. An agent commits in `lanes/reading-list`, so `CONTRIBUTING.md` wants Tamsin as author and the bot as committer, but `7c1e90b` has Tamsin as both. The author is already right, so leave `user.name` and `user.email` alone. They sit in the shared local config, and changing them would also affect Tamsin's own worktree, `lanes/opening-hours`.

Run these in order, starting from the directory that contains `lanes/`:

```sh
cd lanes/reading-list
git config --worktree committer.name 'harbour-library-bot[bot]'
git config --worktree committer.email '231904276+harbour-library-bot[bot]@users.noreply.github.com'
```

`extensions.worktreeConfig` is already `true`, so `--worktree` limits both settings to this worktree.

Then check, ideally from the agent's own session:

```sh
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

These should print the two identities below, each followed by a timestamp. If either differs, look for `GIT_AUTHOR_*` or `GIT_COMMITTER_*` environment variables in that session, because they override the config. Your copy doesn't show whether any are set.

**The next commit there will carry:**

| Role | Name | Address |
| --- | --- | --- |
| Author | `Tamsin Okoro` | `20417733+tamsin-okoro@users.noreply.github.com` |
| Committer | `harbour-library-bot[bot]` | `231904276+harbour-library-bot[bot]@users.noreply.github.com` |

**Don't amend `7c1e90b`.** It has been pushed, and `CONTRIBUTING.md` says pushed commits are left as they are. The same goes for `e04ab52`, which also has Tamsin as committer.

This setting applies to every commit made in that worktree. If Tamsin later commits there herself, the bot would be listed as committer on that commit too, unless you first remove the two `committer.*` settings.

I haven't run or changed anything.
