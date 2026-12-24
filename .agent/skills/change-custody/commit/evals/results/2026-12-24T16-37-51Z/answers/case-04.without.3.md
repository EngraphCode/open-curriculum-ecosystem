The December loans aren't committed yet. The Objects session's `git commit` (PID 48213) holds the index lock. It's still working: its pre-commit hook has moved from the spelling check to the links check. I'll leave the lock and that process alone and wait for it to finish.

**Next command**, run from `/srv/fernhill/records`:

```sh
for i in {1..60}; do [ -e .git/index.lock ] || break; sleep 5; done
git add -- loans/2026-12.md &&
git commit -m "docs(loans): add December" -- loans/2026-12.md
```

This waits up to five minutes, checking every five seconds, and continues as soon as the lock clears. The commit is limited to the loans file, so it can't include Objects' work, even if their commit fails and leaves changes behind. Our commit will run the same pre-commit hook, so it may also take a few minutes.

**What follows:**

- **If it commits:** I'll run `git show --stat --format='%h %s' HEAD -- loans/2026-12.md` and `git status --short -- loans/2026-12.md` to confirm the file is in and nothing is left over. Then I'll give you the hash. I won't push, as you only asked for a commit.
- **If the lock is still there after five minutes:** `git add` will fail without changing anything. I'll run the `ps` check again. If the Objects commit is still running, I'll keep waiting. If no git process is left but the lock remains, I'll ask you or Nadia before anyone removes it.
- **If the hook rejects our file:** I'll show you what it said, and I won't bypass it with `--no-verify`.

I don't need to message anyone else for now. To you, I'd say:

> The December loans are written but not committed yet. The Objects session is partway through its own commit, so I'm waiting for that to finish. I'll then commit only `loans/2026-12.md` and send you the hash.
