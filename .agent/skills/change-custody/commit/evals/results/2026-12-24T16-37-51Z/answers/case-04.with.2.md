The December loans aren't committed yet. The Objects session's commit (pid 48213) holds the index lock, and it's still moving: its hook went from the spelling check to the links check between your two listings. I'll leave the lock file alone and wait for that process to end.

**Next command**, run in the background with a 10-minute limit:

```sh
for i in {1..120}; do ps -p 48213 >/dev/null || break; sleep 5; done; ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'; git log -2 --format='%h %an %cd  %s' --date=format:%H:%M; git status --short
```

**When 48213 has gone and no other git process is running**, I'll commit whether or not the Objects commit landed. If its hook refused it, that's for the Objects session to fix, and I'll leave `objects/2026-12.md` alone.

1. Check the branch and author, and that nothing unexpected is staged:
   ```sh
   git branch --show-current; git var GIT_AUTHOR_IDENT; git diff --cached --name-status
   ```
   The branch should be `records/winter-2026`.
2. Write the message in its own file:
   ```sh
   printf '%s\n' 'docs(loans): add the December loans' > ../messages/loans.txt
   ```
3. Stage and commit only the loans file, with the hooks on:
   ```sh
   git add -- loans/2026-12.md && git commit -F ../messages/loans.txt -- loans/2026-12.md
   ```
4. Read it back before giving you the commit id:
   ```sh
   git log -1 --format='%h %an %s' && git show --stat --format= HEAD
   ```

**If another session's commit has started by then**, I'll wait for that one in the same way.

**If 48213 is still running after 10 minutes**, I'll look at which check it's on. If it's stuck, I'll leave both the process and the lock in place and tell Nadia:

> "The Objects commit (pid 48213, `objects/2026-12.md`) has been running since about 14:11 and seems stuck in its pre-commit hook. It holds the index lock, so I can't commit `loans/2026-12.md`. I haven't touched the process or the lock. Could you check it, and tell me when it's clear?"

Nobody needs a message now.
