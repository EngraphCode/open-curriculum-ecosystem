The December loans aren't committed yet. The Objects session's commit is holding the git lock, and it's still running: its pre-commit hook has moved on from the spelling check to the links check. I'll leave the lock and that process alone and wait for it to finish.

Next I'd run this from `/srv/fernhill/records`. It waits up to 10 minutes, and commits only if that process has ended and the lock is gone:

```sh
for i in {1..120}; do ps -p 48213 >/dev/null || break; sleep 5; done
if ps -p 48213 >/dev/null || [ -e .git/index.lock ]; then
  echo "still locked"; ls -l .git/index.lock; ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'
else
  git add -- loans/2026-12.md &&
  git commit -m 'docs(loans): add December' -- loans/2026-12.md
  git log -2 --stat --format='%h %cd  %s' --date=format:%H:%M
  git status --short
fi
```

Naming the file in the commit keeps it to the loans, even if the Objects commit fails and leaves its own file staged.

What follows depends on the result:

- **It commits:** I check that the new commit contains only `loans/2026-12.md`, then give you its hash. The same hook will run on ours, so expect it to take a few minutes too.
- **The hook rejects it:** I read the error and fix it if it's in the loans file. If it's something else, I bring it to you. I won't bypass the hook with `--no-verify`.
- **It's still locked:** I check what is running. If it's another live commit, I wait again. If the lock is still there with no git process behind it, I ask Nadia before anyone removes it, since they look after the repository and the lock file is under their account.

I don't need to message anyone now, as the Objects commit is progressing normally.
