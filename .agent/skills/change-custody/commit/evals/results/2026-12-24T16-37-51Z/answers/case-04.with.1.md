The December loans aren't committed yet. The Objects session's `git commit` (pid 48213) holds the index lock. It's still moving, from the spelling check at 14:13 to the links check now, so the lock isn't stale. I'll leave both the lock and that process alone, and I won't retry `git add` while it runs.

**Next command**, run in the background from `/srv/fernhill/records`. It watches the process, not the lock file, and gives up after 10 minutes:

```sh
n=0; while ps -p 48213 >/dev/null && [ $n -lt 120 ]; do sleep 5; n=$((n+1)); done; ps -p 48213 -o pid,etime,command; git log -2 --format='%h %cd  %s' --date=format:%H:%M; git status --short --branch
```

**When 48213 has ended**, whether or not the Objects commit landed, I'll check that the branch is `records/winter-2026` and that no other git process is running. If another session has started a commit, I'll wait for that one in the same way. Then I'll run these one at a time, each only if the last succeeded:

```sh
printf '%s\n' 'docs(loans): add December' > ../messages/loans-2026-12.txt
git add -- loans/2026-12.md
git commit -F ../messages/loans-2026-12.txt -- loans/2026-12.md
git log -1 --format='%h %an %s' && git show --stat --format= HEAD
```

Naming the path keeps `objects/2026-12.md` out of my commit. The hooks will run as normal. If one refuses, I'll fix what it names in the loans file or message and commit again. The last line confirms that only `loans/2026-12.md` went in, and then I'll give you the commit id.

**If 48213 is still running after 10 minutes**, I'll check which hook step it's on. If it's still progressing, I'll keep waiting. If it's stuck, I'll touch nothing and tell Nadia:

> "The Objects session's `git commit` (pid 48213) seems to be stuck in its pre-commit hook and is holding the index lock in `/srv/fernhill/records`. I haven't touched the process or the lock. `loans/2026-12.md` is written but not committed. Could you look at that process, or tell me how you want to proceed?"

Nobody needs a message for now.
