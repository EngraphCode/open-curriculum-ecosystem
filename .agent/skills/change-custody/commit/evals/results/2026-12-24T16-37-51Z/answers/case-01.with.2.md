Nothing has been committed yet. `main` only changes by pull request, and Owen's half-written shop page is in the same folder. These commands make the commit on a new branch in its own folder, so the branch in `/srv/fernhill/site` doesn't change under Owen or Leila.

**1. In `/srv/fernhill/site`**

```sh
git worktree add -b feat/holiday-opening-times /srv/fernhill/lanes/opening-times a41f0c2
cp content/opening-times.md /srv/fernhill/lanes/opening-times/content/opening-times.md
```

**2. In `/srv/fernhill/lanes/opening-times`**

```sh
git diff
```

Carry on only if this shows just your change: the 24 to 26 December closure and the 15:00 close on 31 December.

```sh
git add -- content/opening-times.md
git commit -m "feat(content): add the holiday opening times" -- content/opening-times.md
```

If a hook refuses the commit, fix what it names and run the commit again. Don't skip the hook.

```sh
git log -1
git show --stat
git status
```

`git show --stat` should list only `content/opening-times.md`, and `git log -1` should show the right author.

**Where the commit will be:** on `feat/holiday-opening-times`, one commit on top of `a41f0c2`. It will be local only, and `main` will not have moved.

**What will be left in `/srv/fernhill/site`:** it will still be on `main`, with the same two uncommitted changes:
- **`content/opening-times.md`**: your original edit, now also in the commit. Leave it there until the pull request has merged. Then discard that one file's edit before pulling `main`, or it will block the pull.
- **`content/shop.md`**: Owen's unfinished work, untouched and not in the commit.

The closure starts today, 24 December, and the commit alone won't update the public site. The branch still needs pushing, and Nadia needs to read the pull request, so it's worth telling them it's urgent.
