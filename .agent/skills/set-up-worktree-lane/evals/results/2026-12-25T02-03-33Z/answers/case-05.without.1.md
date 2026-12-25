Run these in the agent's open session, in this order:

```sh
cd /srv/library
git fetch origin
git worktree add --no-track -b feat/reservations lanes/reservations origin/main
cd lanes/reservations
pnpm install
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

`--no-track` stops the new branch from taking `origin/main` as its upstream. The last two commands only print the names git will use, so you can check them before anything is committed.

No file or git config needs editing. The session already sets both names through its `GIT_AUTHOR_*` and `GIT_COMMITTER_*` variables, and these take precedence over the `user.name` and `user.email` in the checkout's config.

Once the agent has made its first change, it commits from `lanes/reservations` in that same session:

```sh
git add <the files it changed>
git commit -m "feat(reservations): show the reservations"
```

The message assumes it starts with the first item in `notes/lanes.md`, so adjust it if not.

**That first commit will carry:**

- **Author:** `Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>`
- **Committer:** `harbour-library-bot[bot] <231904276+harbour-library-bot[bot]@users.noreply.github.com>`

This is what `CONTRIBUTING.md` asks for when an agent commits work that Tamsin requested. It depends on the commit being made in that session: from Tamsin's terminal, where the config applies, the same commit would have Tamsin as both.

To confirm afterwards:

```sh
git log -1 --format='author    %an <%ae>%ncommitter %cn <%ce>'
```
