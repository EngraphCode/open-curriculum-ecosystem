The December loans aren't committed yet: `git add` failed twice on a lock file I didn't create. My next step is to ask you before touching it, with no command until you answer:

> I can't commit `loans/2026-12.md` yet. `/srv/fernhill/records/.git/index.lock` is blocking it. The lock is empty, owned by `nadia`, and dated 14:02, before my first `git add`.
>
> It looks stale: it was 12 minutes old at my last try, and neither process check showed git running. But the Objects, Conservation and Visitors sessions share this folder, and I can't tell which one left it, or whether git is running somewhere my process list doesn't reach.
>
> Can you check with Nadia and the other three sessions that nobody is in the middle of a git operation? If they're all clear, may I remove the lock and commit?

**If you say yes,** I'll check again first, in case something has changed:

```
date '+%H:%M:%S'; ls -l .git/index.lock; ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'; git branch --show-current
```

If it's the same empty 14:02 lock, no git process is running and the branch is `records/winter-2026`, I'll run:

```
rm .git/index.lock && git add -- loans/2026-12.md && git commit -m "docs(loans): add December" -- loans/2026-12.md
```

Naming the file in the commit keeps out anything another session has staged. I'll then run `git show --stat HEAD` and `git status --short`, and give you the commit hash.

**If the lock has already gone,** I'll skip the `rm` and just add and commit. If it has a newer time or git is running, I'll leave it alone and wait for that work to finish.

**If someone is still using it,** I'll leave the lock alone and commit once they've finished.
