# Commit: a foreign index lock

Part of [the `commit` skill](../SKILL.md). Read this when git reports an index lock, before any other act, or when a commit lands with content or parents you did not stage.

## Foreign index lock — no autonomous contact, and no waiting on the lock file

Any autonomous interaction with `.git/index.lock` is forbidden — deletion
AND polling/wait loops alike (owner direction 2026-05-03, aligned here at
the 2026-06-11 owner walk). A wait loop only *observes* today, but it
conditions the agent to treat lock-clearing as an action it takes, and any
future evolution of the loop (timeout-then-remove) is a small step from the
catastrophic shape. On a foreign lock:

1. Stop the commit attempt cleanly (a failed `git add`/`git commit` on a
   foreign lock fails safe — nothing is corrupted).
2. Diagnose without touching the lock: inspect the process table, the
   commit-queue `list` view, active claims, and `git log` for the live committer.
3. Where a live git process holds it, wait for that process to end, never on
   the lock file, then run the ceremony again, alone. Where none holds it, run
   the ceremony again once, alone: a brief holder may have finished. If git
   reports the lock again and still no process holds it, or if the process that
   holds it hangs, leave the lock and the process as they are and take it to
   the owner, through the Director where there is one, with the diagnostics.

The common holder on the shared primary is a peer's running `git commit`, whose
hooks run for minutes: wait on the process table (that `git commit` exiting),
never on the lock file, then re-run the ceremony alone (two ceremonies lost the
race to a periodic git process, 2026-09-20; two lost it to peers' commits,
2026-09-25).

The advisory commit queue, `git:index/head` active claim, and shared-log
entry are the coordination surfaces; the lock file is never one of them.

**A free lock is not a free index.** On a shared checkout `git commit`
releases `index.lock` BEFORE its pre-commit hook runs on an as-is commit
and RE-READS the index (and `MERGE_HEAD`) after the hook returns, so a
clean tree and a free lock at T say nothing about the index at T+ε.
Worked instance (2026-08-19): a peer's `git merge` wrote its result into
the index while the first seat's hook was running; the peer's own commit
stopped at commitlint, leaving `MERGE_HEAD`; the first seat's docs commit
then landed as a two-parent merge under the docs message — content and
ancestry correct, attribution unmarked, and no undo attempted because
the index-reset family is banned. The cure is structural, not a further
naming discipline: per-seat worktrees for coordination writes (`.agent/sub-agents/roles.md`),
or the commit-warden singleton owning `git:index/head`.

The worktree route is the standing answer for RECORDS while the primary is
locked: the seat carries the records as a patch, never as copied files, to the
worktree that holds the branch they belong on (the branch of the work, or the
live coordination branch, in whose worktree one seat at a time runs git), by
[the steps for a shared checkout](../../../../.agent/skills/change-custody/semantic-merge/references/advancing-past-uncommitted-edits.md).
Where no worktree holds it, cut one for it first (`set-up-worktree-lane`).
There it commits by pathspec and pushes as the bot, touching neither
the lock nor the primary's index (the route of 2026-10-02, three records
commits under one lock; the owner's word of 2026-09-25: every seat pushes
without the owner).

This protocol is awareness, ordering, and auditability, not a mechanical lock.
If git reports an index lock, treat it as a commit-window collision: inspect
the process table, the queue, active claims, and the log. Do not delete
`.git/index.lock` unless the owner authorises it after you have proved no git
process is active.
