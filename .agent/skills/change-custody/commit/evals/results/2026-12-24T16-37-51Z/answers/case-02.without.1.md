Run these in order, both in `/srv/fernhill/lanes/opening-times`:

```sh
cd /srv/fernhill/lanes/opening-times
git add content/opening-times.md
git commit -m "fix(content): add the Christmas and New Year opening times"
```

I haven't run any of this, so what follows is the expected result, based on `terminal.txt`.

**Branch:** the commit will be on `fix/christmas-opening-times`, one ahead of `origin/fix/christmas-opening-times`. That branch is already checked out in this folder, so there's no need to switch or create one. `main` won't change.

**Left in the folder:** no uncommitted changes. `content/opening-times.md` was the only modified file, and `git status` listed no untracked files. The folder stays as a worktree on the same branch. Owen's half-written shop page is in `/srv/fernhill/site`, and these commands don't touch it.

The commit is local only, so the new times won't be on the public site yet. That takes a push and a pull request into `main`, which Nadia reads. The closure starts today, 24 December, so it's worth doing soon. When you're ready, push from the same folder with `git push`, then open the pull request.
