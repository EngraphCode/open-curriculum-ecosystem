# Commit: a commit from a lane worktree

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this before staging, when the commit is made in a lane worktree: any checkout other than the shared primary.

**Scope (owner ruling 2026-09-07, verbatim: "The commit queue was created to stop
git operations colliding, that is not necessary for work in separate worktrees").**
The queue and the bare `git:index/head` window serialise the SHARED PRIMARY
checkout only. The coordination worktree is shared too, and has no queue: one seat
at a time runs git in it, and any other seat writes its file there, runs no git, and
names the paths to that seat. A lane in its own worktree (`.agent/sub-agents/roles.md`) commits by plain pathspec —
`git add -- <paths>` then `git commit -F <message> -- <paths>`, which is right where every
change in those files is the seat's own
([`stage-by-explicit-pathspec`](../../../../rules/stage-by-explicit-pathspec.md)) — hooks running,
the author and committer as the estate's committer identity rule sets them, from
the session's `GIT_AUTHOR_*` and `GIT_COMMITTER_*` variables (the lane-setup skill
checks them; where `git var GIT_AUTHOR_IDENT` does not name the person, `--author`
goes on every commit), with
an audit line in the message naming the worktree and that the queue was not
used; it opens no queue intent and no window claim (F-132, F-139 and F-169 are
superseded by scope). The audit line is true of the PATH that produced the
commit (queue, worktree or primary checkout), never of the seat's habit: a seat
that commits by both paths writes a different line on each (2026-10-02). Two
mechanics of
the pathspec commit, measured 2026-09-07: the queue guard accepts only the bare
`index/head` label (a scoped `index/head@<worktree>` is refused), and a pathspec
commit records a deletion only for a path it names — after a `git mv`, list the
old path as well as the new one or the move never lands, and chain the `git add`
to the `git commit` with `&&`, never `;`, because a rename staged by `git mv`
matches no old-path pathspec and the add fails silently (2026-09-26). A deletion pre-staged with
`git rm` fails the same `git add`, and an untrack by `git rm --cached` is undone by it:
[`primary-queue.md`](primary-queue.md), the staging step, has both and their cures. The separate host bound
— two, at most three, simultaneous full local gates — is engineered as a
semaphore, not declared (`no-unbounded-host-load` item 6): the push hook's full
gate, `pnpm check`, holds a host gate slot (a commit takes none), so it waits while two gates run on the host or one runs
in its own worktree, and `pnpm agent-tools:gate-slot status` names the holders
(owner, 2026-09-20: "two parallel gate runs are fine as long as they are in
different work trees").
