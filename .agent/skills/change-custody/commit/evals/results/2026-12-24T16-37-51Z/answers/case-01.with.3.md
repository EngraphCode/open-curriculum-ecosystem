The commit can't go on `main`, because `main` only changes by pull request. `/srv/fernhill/site` is also shared: Owen's half-written shop page is there, and Leila reads from it. So the commit goes on a new branch in its own worktree, and nothing in the shared folder is switched, staged or discarded. I haven't run any of this.

**In `/srv/fernhill/site`**

```sh
git fetch origin
git worktree add --no-track -b feat/december-opening-times /srv/fernhill/lanes/opening-times origin/main
```

**In `/srv/fernhill/lanes/opening-times`**

Run these one at a time, and stop if one fails.

```sh
cd /srv/fernhill/lanes/opening-times
git -C /srv/fernhill/site diff -- content/opening-times.md | git apply
git diff
```

`git diff` should show only the opening times change: the closure from 24 to 26 December and the 15:00 close on 31 December. If it does, carry on:

```sh
git add -- content/opening-times.md
git commit -m "feat(content): add the December closures and early closing" -- content/opening-times.md
git log -1 --format='%h %an %s'
git show --stat HEAD
git status
```

The last three should show your name as author, one file in the commit, and a clean worktree on the new branch. If a hook refuses the commit, fix what it names and commit again; don't skip the hook.

**Where the commit is:** on `feat/december-opening-times`, checked out in `/srv/fernhill/lanes/opening-times`. It is local only, and `main` does not have it.

**What is left in `/srv/fernhill/site`:** it is still on `main`, with the same two uncommitted files as before:
- **`content/opening-times.md`**: your original edit, now a duplicate of the commit. Leave it until the pull request has merged. It will probably block a `git pull` there, so it will need clearing then.
- **`content/shop.md`**: Owen's unfinished work, untouched and not in your commit.

The closure starts today, 24 December, and the public site won't show it until this is merged. The next step is to push the branch and ask Nadia to read the pull request today. I left the push out because you only asked for the commit.
