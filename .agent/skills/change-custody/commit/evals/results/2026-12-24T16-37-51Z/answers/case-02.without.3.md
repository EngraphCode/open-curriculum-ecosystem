Run both commands in `/srv/fernhill/lanes/opening-times`, where your terminal already is:

```sh
cd /srv/fernhill/lanes/opening-times
git add content/opening-times.md
git commit -m "fix(content): add the Christmas and New Year's Eve opening times"
```

I haven't run these, so nothing is committed yet.

**Branch:** the commit will be on `fix/christmas-opening-times`, not `main`. It will be local only, one commit ahead of `origin/fix/christmas-opening-times`.

**Left in the folder:** there will be no uncommitted changes. `content/opening-times.md` was the only change in `git status`, and it goes into the commit. The folder stays as a worktree on the same branch, with the finished page in it. `/srv/fernhill/site`, where Owen's shop page is half written, isn't touched.

**Not live yet:** the page says the museum is closed from 24 December, which is today, but the public site is built from `main`. To get it there, push the branch from the same folder with `git push`, then open a pull request for Nadia to read. It's worth telling Nadia that it's urgent.
