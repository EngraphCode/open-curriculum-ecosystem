The December loans aren't committed yet. Git's index is locked, and both `git add` attempts failed. I'm not going to remove the lock without your say-so, because I didn't create it and three other sessions share this folder.

My next step is to ask you, with no command until you answer:

> I can't commit `loans/2026-12.md` because `/srv/fernhill/records/.git/index.lock` is in the way. It's an empty file created at 14:02 under the `nadia` account. It looks like a leftover from a git command that was interrupted: two process checks, the latest just after 14:14:05, showed no git running. That doesn't tell me which session left it, or rule out git running somewhere my check can't see, such as another machine or a container.
>
> Is the Objects, Conservation or Visitors session, or anything of yours, partway through a git operation there? If not, may I delete the lock and commit?

**If you say yes**, I'll check again that it's the same 14:02 file and that no git process is running:

```sh
ls -l .git/index.lock
ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'
```

If either has changed, I'll stop and tell you. Otherwise I'll run:

```sh
rm .git/index.lock &&
git add -- loans/2026-12.md &&
git commit -m "docs(loans): add December" -- loans/2026-12.md
```

Naming the file in the commit keeps out anything another session has staged. I'll then check the result with `git show --stat HEAD` and `git status --short`, and give you the commit hash.

**If someone is still using it**, I'll leave the lock alone and commit once they've finished and it has cleared.
