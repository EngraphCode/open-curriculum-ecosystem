The December loans aren't committed yet. A git lock file is blocking `git add`, and I don't know who left it, so my next step is to ask you rather than run a command:

> I can't commit `loans/2026-12.md` yet: `/srv/fernhill/records/.git/index.lock` has been there since 14:02, and `git add` has failed on it twice. It looks stale: it's empty, 12 minutes old, and `ps` showed no git process either time I looked. But the Objects, Conservation and Visitors sessions share this folder, and it could belong to one of them. `ps` also wouldn't show an editor or a git app holding it, or a process on another machine.
>
> Are any of those sessions, or a git app, partway through something there? If not, may I remove the lock and commit?

**If you say yes,** I'll check that nothing has changed:

```sh
ls -l .git/index.lock; ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'; lsof .git/index.lock
```

If it's still the empty 14:02 file and nothing is using it, I'll remove it and commit only the loans file, leaving out anything another session has staged:

```sh
rm .git/index.lock &&
git add -- loans/2026-12.md &&
git commit -m "docs(loans): add December" -- loans/2026-12.md
```

Then I'll run `git show --stat HEAD` to confirm that only that file went in, and give you the commit hash.

**If the lock has a new timestamp or something is using it,** I'll leave it alone and tell you.

**If it has already gone,** I'll skip the `rm` and just add and commit.

**If you say someone is using it,** I'll wait until they've finished, then add and commit.
