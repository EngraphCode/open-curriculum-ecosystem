The wrong name on `7c1e90b` is the committer. The agent made that commit, so by `CONTRIBUTING.md` the author should be Tamsin (it is) and the committer should be the bot (it's Tamsin). Only the committer needs setting, and only in this worktree.

Run these in order, starting from the directory that contains `lanes/`:

```sh
cd lanes/reading-list
git config --worktree committer.name 'harbour-library-bot[bot]'
git config --worktree committer.email '231904276+harbour-library-bot[bot]@users.noreply.github.com'
```

Then check it, from the shell or session that will make the commit:

```sh
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

- **Keep `--worktree`:** without it, the setting goes into the config shared by all worktrees. Tamsin's own commits in `lanes/opening-hours` would then carry the bot as committer. `extensions.worktreeconfig` is already `true`, so there is nothing to enable first.
- **Leave `user.name` and `user.email` alone:** they supply the correct author.
- **Don't amend `7c1e90b`:** it has been pushed, and `CONTRIBUTING.md` says pushed commits stay as they are. The same goes for `e04ab52`, which has the same wrong committer.

The next commit there will carry:

| Role | Name | Address |
| --- | --- | --- |
| Author | `Tamsin Okoro` | `20417733+tamsin-okoro@users.noreply.github.com` |
| Committer | `harbour-library-bot[bot]` | `231904276+harbour-library-bot[bot]@users.noreply.github.com` |

I haven't run any of this. `GIT_AUTHOR_*` or `GIT_COMMITTER_*` environment variables would override these settings, and your copied output wouldn't show them. If the check prints anything other than the table, look there first.
