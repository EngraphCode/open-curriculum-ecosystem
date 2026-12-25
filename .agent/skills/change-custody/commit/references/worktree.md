# Commit: special places, and a path that is untracked

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this when you commit in the coordination worktree or in a clone
of your own, when the hooks do not run under a standing ruling, or before you commit a `git rm --cached`. Steps 2 and 5 of the
main file hold what every commit needs.

**The coordination worktree is shared.** One seat at a time runs git in it. Any other seat writes its file there, runs no git,
and names the paths to that seat.

**A clone that only you use,** such as a cloud session's, commits on its own branch, as a worktree does.

**The message file where the hooks do not run** under a standing ruling goes where
[`cloud-environment.md`](../../../../claude-harness-integrations/cloud-environment.md) says, under the real git directory and
under a name only you use.

**The author and committer** come from the session's `GIT_AUTHOR_*` and `GIT_COMMITTER_*` variables.

**After `git rm --cached`, commit with no path.** While the file is on disk, a commit that names it keeps it tracked, even where
`.gitignore` lists it. A commit with no path takes the whole index, so first read `git diff --cached --name-status`: it must
hold nothing but your change. If it holds other work of yours, commit that first, by path: the untrack stays staged. If it
holds somebody else's, wait until they have committed, or untrack the file in a worktree of your own.
