These commands commit the page on a new branch in its own worktree. `main` only changes by pull request, and Owen and Leila are also working in `/srv/fernhill/site`, so switching branches there would move them too.

**1. In `/srv/fernhill/site`**

```sh
git worktree add -b fix/opening-times /srv/fernhill/lanes/opening-times main
cp content/opening-times.md /srv/fernhill/lanes/opening-times/content/opening-times.md
```

**2. In `/srv/fernhill/lanes/opening-times`**

```sh
cd /srv/fernhill/lanes/opening-times
git diff
git add content/opening-times.md
git commit -m "fix(content): add the Christmas and New Year opening times"
git show --stat HEAD
```

`git diff` should show only the 24 to 26 December closure and the 15:00 close on 31 December. `git show` should list only `content/opening-times.md`.

**3. Back in `/srv/fernhill/site`**

```sh
cd /srv/fernhill/site
git diff --quiet fix/opening-times -- content/opening-times.md && git restore content/opening-times.md
git status
```

This removes the uncommitted copy of your edit only if it matches the commit exactly. If `git status` still lists `content/opening-times.md`, the two differ and nothing was discarded.

**Once these have run**

- **Branch:** the commit is on `fix/opening-times`, one commit ahead of `main`. It is local only and not pushed. `main` stays at `a41f0c2`.
- **Left in `/srv/fernhill/site`:** it is still on `main`, with Owen's half-written `content/shop.md` modified and uncommitted, as it was. `content/opening-times.md` is back to the `main` version, so Leila will read the old times there until the change is merged and pulled.

The closure starts today, but the public site won't show it until the pull request is merged. When you're ready to publish, run `git push -u origin fix/opening-times` in `/srv/fernhill/lanes/opening-times`, open a pull request, and let Nadia know it's urgent.
