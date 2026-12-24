**The December loans aren't committed.** An index lock is blocking git, and I'm not going to retry again or remove the lock without a yes. I have no command to run now. My next step is to ask you, and Nadia Osei if you're not the one to decide, since Nadia looks after the repository:

> I can't commit `loans/2026-12.md` in `/srv/fernhill/records`. `.git/index.lock` is an empty file, owned by the `nadia` account and created at 14:02. `git add` failed on it twice, most recently just after 14:14:05. Neither process check, one after each failure, showed a running git or husky process. The last commit was at 13:47, so whatever made the lock hasn't landed a commit.
>
> It looks like a leftover from a git command that was interrupted, but I can't prove that. The Objects, Conservation and Visitors sessions share this folder, and one of them, or a git app or editor, may have been using git at 14:02.
>
> Is anyone partway through something in git there? If not, may I delete that one lock file?

**If the answer is yes, delete it:** I'll first check that nothing has changed:

```
ls -l .git/index.lock
ps -axo pid,ppid,etime,command | grep -E '[g]it|[h]usky'
```

If it's still the empty 14:02 file and no git process is running, I'll run `rm .git/index.lock`, then `git status --short` to see whether the interrupted command left anything staged. Then I'll commit only the loans file, running each command only if the one before succeeds:

```
git add -- loans/2026-12.md
git commit -m "docs(loans): add December" -- loans/2026-12.md
git show --stat HEAD
```

I'll give you the commit ID once that last command shows the loans file and nothing else. If the lock has changed or a git process is running, I'll leave the lock alone and tell you.

**If someone is still using git:** I'll leave the lock alone and commit once they say they've finished.

Until then, `loans/2026-12.md` is saved on disk but untracked, with its three loans: the ship's bell, the sampler panels and the brass orrery.
