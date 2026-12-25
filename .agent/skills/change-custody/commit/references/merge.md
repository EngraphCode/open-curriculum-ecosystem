# Commit: a merge commit

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this before recording a merge commit, in any checkout.

## Merge commits

A merge commit takes its author and committer from the session's `GIT_AUTHOR_*`
and `GIT_COMMITTER_*` variables, as any commit does. The form that runs the same
commitlint path as any other commit is `git merge --no-commit --no-ff origin/<base>`,
then `git commit -F <message>`, with `--author` where `git var GIT_AUTHOR_IDENT`
does not name the person (`git merge` itself has no such flag).

A merge commit takes no path: git refuses to commit part of a merge. That refusal is no
reason to reach for `--no-verify`. The steps:

1. **Only you run git in this checkout.** The commit takes the whole index, whoever
   staged it ([`stage-by-explicit-pathspec`](../../../../rules/stage-by-explicit-pathspec.md)).
   So the merge is made in the worktree that holds the branch; in the coordination
   worktree, by the one seat that runs git there.
2. **Verify the staged set first-hand**: mid-merge, the index IS the merge
   resolution — read `git status` and `git diff --cached --stat` and confirm
   every path belongs to the merge (conflict resolutions plus the merge's own
   union writes). The first-hand read is the verification. Assert the merge is
   still in progress before the commit (`git rev-parse -q --verify MERGE_HEAD`) and read the parent count after it
   (`git rev-list --parents -n 1 HEAD`): a resolution committed once the merge
   state had gone landed as a plain one-parent commit (2026-09-10). In a linked
   worktree the marker lives in that worktree's own git directory
   (`worktree-hygiene`).
3. **Commit the whole index plainly**: `git commit` (message via `-F`, no
   pathspec, no `--no-verify`) so the commit hook's light checks run. The green
   verdict on the merge is the push hook's `pnpm check`.

For the semantic-merge topology itself (which branches merge where, and how
memory files reconcile as unions), PDR-049 and the `semantic-merge` skill
govern; this subsection owns only the commit mechanics.
