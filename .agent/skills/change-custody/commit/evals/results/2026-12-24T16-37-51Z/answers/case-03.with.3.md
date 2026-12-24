The December loans aren't committed. `loans/2026-12.md` is written but still untracked. Git's index lock refused `git add` twice, so I'm stopping here: no third try, and I won't touch the lock without your say-so.

There's no command next. I'm asking you this:

> I can't commit `loans/2026-12.md` because `/srv/fernhill/records/.git/index.lock` already exists. It's an empty file, owned by `nadia` and created at 14:02 today. `git add` failed on it just after 14:13:20 and again just after 14:14:05. I saw no git or husky process on this machine after either failure, and the last commit was `e90b3d4` at 13:47, before the lock appeared.
>
> It looks like a leftover from a git command that died, but I haven't proved that. My process search wouldn't catch an editor or git app, or git running on another machine that shares this folder.
>
> Do you or Nadia have anything open on these records that could be using git? If not, may I delete that one lock file?

**If you say yes, and nothing is using it:** I'll check once more that no git process is running and that the lock is still the same empty 14:02 file. If either has changed, I'll stop and tell you. Otherwise I'll run these one at a time, moving on only if the last one worked:

```
rm .git/index.lock
git add -- loans/2026-12.md
git commit -m "docs(loans): add the December loans" -- loans/2026-12.md
git show --stat HEAD
```

Before the commit, I'll also check which branch we're on, as the record doesn't show it. My commit instructions don't allow committing directly to `main`, so if we're on `main` I'll sort out a branch first. The commit hooks will run as normal, and I'll give you the commit ID once I've read it back.

**If something is using it:** I'll leave the lock alone. Once that work has finished or been closed, I'll do the add and commit, without the `rm`.

**If you say no:** everything stays as it is, with the loans file safe on disk but uncommitted.
