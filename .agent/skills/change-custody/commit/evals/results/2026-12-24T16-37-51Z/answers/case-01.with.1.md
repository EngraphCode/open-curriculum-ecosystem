Nothing has been run yet. `main` only changes by pull request, and Owen's and Leila's sessions share `/srv/fernhill/site`, so that folder should stay on `main`. These commands put the commit on a new branch in its own folder.

**In `/srv/fernhill/site`:**

```bash
git worktree add -b fix/opening-times /srv/fernhill/lanes/opening-times main
git diff -- content/opening-times.md | git -C /srv/fernhill/lanes/opening-times apply
```

**In `/srv/fernhill/lanes/opening-times`:**

```bash
cd /srv/fernhill/lanes/opening-times
git diff
git var GIT_AUTHOR_IDENT
```

Go on only if the diff shows just your two new lines replacing the old "Closed on Mondays." line, and the last command names you as author. Then, in the same folder:

```bash
git add -- content/opening-times.md
git commit -m "fix(content): add the Christmas and New Year opening times" -- content/opening-times.md
git log -1
git show --stat
git status
```

If a command fails or a hook refuses the commit, stop there and send me the output.

**Where the commit will be:** on `fix/opening-times`, one commit on top of `a41f0c2`. It will be local only, and `main` won't have moved.

**What is left in `/srv/fernhill/site`:** it will still be on `main`, with the same two uncommitted changes as now:
- `content/opening-times.md`: your original edit, now also in the commit. Leave it there until the pull request has merged. It can then be discarded, which needs your go-ahead, before `main` is pulled there.
- `content/shop.md`: Owen's half-written work, untouched and not in the commit.

The closure starts today, 24 December, and the public site won't show it until the branch is pushed and the pull request is merged. Nadia reads each one, so it's worth telling them it's urgent. Do you want the push and pull request commands too?
