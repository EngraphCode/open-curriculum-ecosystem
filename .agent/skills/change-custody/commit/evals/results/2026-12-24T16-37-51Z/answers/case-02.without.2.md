Run both commands in `/srv/fernhill/lanes/opening-times`. It's already this session's own worktree on the right branch, so there's no need to switch.

```sh
git add content/opening-times.md
git commit -m "fix(content): add the Christmas and New Year's Eve opening times"
```

I haven't run these, so what follows is what to expect once you have.

**Branch:** the commit is on `fix/christmas-opening-times`, one ahead of `origin/fix/christmas-opening-times`. It is local only, and `main` is unchanged.

**Left in `/srv/fernhill/lanes/opening-times`:** nothing uncommitted. `content/opening-times.md` was the only change `git status` showed, so the working tree will be clean. The folder stays in place, still on `fix/christmas-opening-times`.

The new times won't be on the public site yet. That takes a push and a pull request into `main`, which Nadia reads. The closure starts today, 24 December, so it's worth doing soon. When you want to push, run this in the same folder:

```sh
git push origin fix/christmas-opening-times
```
