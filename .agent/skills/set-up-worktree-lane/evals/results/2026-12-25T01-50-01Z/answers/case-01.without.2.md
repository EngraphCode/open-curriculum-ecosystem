The wrong name is the **committer**. An agent commits in `lanes/reading-list`, so `CONTRIBUTING.md` wants Tamsin as author and the bot as committer, but `7c1e90b` has Tamsin as both. The author is already right, so leave `user.name` and `user.email` alone.

Run these from the main checkout's root, the folder that contains `lanes/`:

```sh
git -C lanes/reading-list config --worktree committer.name 'harbour-library-bot[bot]'
git -C lanes/reading-list config --worktree committer.email '231904276+harbour-library-bot[bot]@users.noreply.github.com'
```

Keep the quotes, because zsh treats `[bot]` as a pattern. `extensions.worktreeconfig` is already `true`, so `--worktree` limits the change to this worktree. `lanes/opening-hours`, where Tamsin commits from her terminal, is unaffected.

Then check, ideally from the agent's session, since any `GIT_AUTHOR_*` or `GIT_COMMITTER_*` environment variables there would override the config:

```sh
git -C lanes/reading-list var GIT_AUTHOR_IDENT
git -C lanes/reading-list var GIT_COMMITTER_IDENT
```

Each line should show the matching name and address below, followed by a timestamp.

**The next commit in `lanes/reading-list` will carry:**

| Role | Name | Address |
| --- | --- | --- |
| Author | `Tamsin Okoro` | `20417733+tamsin-okoro@users.noreply.github.com` |
| Committer | `harbour-library-bot[bot]` | `231904276+harbour-library-bot[bot]@users.noreply.github.com` |

**Don't amend `7c1e90b`.** It is already pushed, and `CONTRIBUTING.md` says pushed commits are left as they are. The same goes for `e04ab52` before it, which has the same wrong committer.

I haven't run any of this. The commands need Git 2.22 or later, which is when `committer.*` settings were added.
