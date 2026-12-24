# Commit: staging and committing by path

Part of [the `commit` skill](../SKILL.md). Read this before staging, in any checkout.

**Where.** Commit in the worktree that holds your branch. The primary checkout stays on the default branch (the human
engineer, 2026-12-11), and the hook refuses a commit there. If your change is there, make your own part of it again on a
branch in a worktree, cutting one if you have none, and leave the original as it is until the change has merged
([`never-commit-to-main`](../../../../.agent/rules/never-commit-to-main.md) has the commands). A clone that only you use, such as
a cloud session's, commits on its own branch in the same way.

**The coordination worktree is shared.** One seat at a time runs git in it. Any other seat writes its file there, runs no git,
and names the paths to that seat.

**How.** `git add -- <paths>`, then `git commit -F <message-file> -- <paths>`, with the hooks running. The commit takes each
named file whole, as it is on disk: where a file also holds somebody else's edits, follow
[`stage-by-explicit-pathspec`](../../../../.agent/rules/stage-by-explicit-pathspec.md). The message file is your own, in
your own scratch folder: never `.git/COMMIT_EDITMSG`, and never in a folder that other sessions use. The author and
committer come from the session's `GIT_AUTHOR_*` and `GIT_COMMITTER_*` variables; where `git var GIT_AUTHOR_IDENT` does
not name the person, `--author` goes on every commit.

**A path that git moved, removed or untracked needs care:**

- After `git mv`, add the new path alone, then name both paths in the commit. With the new path alone, the commit keeps the
  old file too. An add that names the old path fails (exit 128): commit only once the add has succeeded.
- After `git rm`, leave the path out of the add, which would fail in the same way, and name it in the commit.
- After `git rm --cached`, commit with no path. While the file is on disk, a commit that names it keeps it tracked, even where
  `.gitignore` lists it. A commit with no path takes the whole index, so first read `git diff --cached --name-status`: it must
  hold nothing but your change.

**After.** Read the commit back from git (`git log -1`, `git show --stat`) before you report its id.

A commit takes no host slot. A push does, for its full check, so it can wait for another worktree's;
`pnpm agent-tools:gate-slot status` names the holders
([`no-unbounded-host-load`](../../../../.agent/rules/no-unbounded-host-load.md) item 6).
