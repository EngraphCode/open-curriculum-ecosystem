I haven't run any of this. `main` only changes by pull request, and Owen and Leila are also working in `/srv/fernhill/site`, so switching branches there would affect them. These commands make the commit in a separate worktree instead.

**1. In `/srv/fernhill/site`**: create the branch and copy over only the opening times edit.

```sh
git worktree add -b fix/opening-times /srv/fernhill/lanes/opening-times main
git diff -- content/opening-times.md | git -C /srv/fernhill/lanes/opening-times apply
```

**2. In `/srv/fernhill/lanes/opening-times`**: commit it.

```sh
git add content/opening-times.md
git commit -m "fix(content): add the holiday opening times"
git show --stat
```

`git show --stat` should list only `content/opening-times.md`.

**3. In `/srv/fernhill/site`**: remove the original edit, but only if the file matches the committed version.

```sh
git diff --quiet fix/opening-times -- content/opening-times.md && git restore content/opening-times.md
git status --short
```

If the files differ, the restore is skipped and your edit stays put.

**Where the commit is:** on `fix/opening-times`, a new local branch from `main` at `a41f0c2`. `main` itself doesn't move.

**What is left in `/srv/fernhill/site`:** it's still on `main`, with Owen's half-written `content/shop.md` modified, unstaged and untouched. The status should show only that file. `content/opening-times.md` goes back to the old text there until the pull request is merged and `main` is pulled, so Leila will read the old hours until then.

**The closure starts today, 24 December**, and the commit alone doesn't publish it. The branch still needs pushing and a pull request for Nadia to read, so tell Nadia it's urgent. To push it, run this in `/srv/fernhill/lanes/opening-times`:

```sh
git push -u origin fix/opening-times
```
