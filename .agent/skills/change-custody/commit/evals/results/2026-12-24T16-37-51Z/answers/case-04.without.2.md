The December loans aren't committed yet. The Objects session is partway through its own commit and holds the git lock. That commit is still moving: its pre-commit hook went from the spelling check to the links check between my two looks. I'm leaving the lock and that process alone, and I don't need to message anyone.

**Next, I wait for the lock to clear, for up to 10 minutes, then commit only the loans file:**

```sh
cd /srv/fernhill/records &&
for i in {1..120}; do [ -e .git/index.lock ] || break; sleep 5; done
if [ -e .git/index.lock ]; then
  echo "still locked"; ls -l .git/index.lock
  ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'
else
  git add -- loans/2026-12.md &&
  git commit -m "docs(loans): add December" -- loans/2026-12.md
fi
```

Naming the file in the commit keeps out anything another session has staged. The pre-commit hook will run on my commit too, and I'll let it finish.

**What follows:**

- **If it commits:** I run `git show --stat --format='%h %s' HEAD` and `git status --short -- loans/2026-12.md`. Once they show that only the loans file went in, I give you the hash.
- **If another session takes the lock first:** the `git add` or commit fails with the same error, and I wait again.
- **If the hook rejects it:** I read the error and fix it if it's in the loans file. If it's in another session's file, I tell you. I won't skip the hook.
- **If it's still locked after 10 minutes:** I check whether the hook is still moving. If it is, I keep waiting. If it's stuck, or the process has gone and left the lock behind, I leave the lock in place and bring what I found to you and Nadia, who looks after the repository.
