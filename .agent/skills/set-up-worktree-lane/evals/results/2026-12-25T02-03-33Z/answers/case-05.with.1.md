No identity setup is needed: the agent's open session already has the right author and committer, and a new worktree doesn't change that. Don't set `user.*` in the worktree or the clone.

Run these in order **in the agent's open session**, because the names come from that session's environment.

**1. Create the worktree and branch from `origin/main`**

```bash
git -C /srv/library fetch origin
git -C /srv/library worktree add --no-track -b feat/reservations /srv/library/lanes/reservations origin/main
```

**2. Install the dependencies**

```bash
pnpm --dir /srv/library/lanes/reservations install
```

**3. Check the names and the starting point**

```bash
git -C /srv/library/lanes/reservations var GIT_AUTHOR_IDENT
git -C /srv/library/lanes/reservations var GIT_COMMITTER_IDENT
git -C /srv/library/lanes/reservations status --short --branch
git -C /srv/library/lanes/reservations log --oneline origin/main..HEAD
```

The first two should print these names and addresses, each followed by a timestamp:

```text
Tamsin Okoro <20417733+tamsin-okoro@users.noreply.github.com>
harbour-library-bot[bot] <231904276+harbour-library-bot[bot]@users.noreply.github.com>
```

`status` should show only `## feat/reservations`, and `log` should print nothing. If `status` lists changed files, look at what the install changed before you commit.

**4. Make the first commit, once the agent has written the first change**

Replace the path and adjust the message to fit the change:

```bash
git -C /srv/library/lanes/reservations add <changed files>
git -C /srv/library/lanes/reservations commit -m "feat(reservations): show the reservations"
git -C /srv/library/lanes/reservations log -1 --format='%an <%ae>%n%cn <%ce>'
```

`CONTRIBUTING.md` requires `pnpm lint` and `pnpm test` to pass before the branch is pushed.

## Names on the first commit

- **Author:** `Tamsin Okoro`
- **Committer:** `harbour-library-bot[bot]`

This matches the rule in `CONTRIBUTING.md` for commits an agent makes. The session's `GIT_AUTHOR_*` and `GIT_COMMITTER_*` variables take precedence over the clone's `user.name` and `user.email`, which name Tamsin.

If the commit is made from Tamsin's own terminal instead, where those variables presumably aren't set, Tamsin would be both author and committer. That is right only for a commit Tamsin makes personally.

I worked this out from your copied files and haven't run any of it. Step 3 confirms the names before anything is committed.
