# Semantic Merge: advancing past uncommitted memory edits

Part of [the `semantic-merge` skill](../SKILL.md). Read this when uncommitted memory edits must move onto a newer base (before step 6's merge), or when you are tempted to stash, reset or check out a file to clear the tree.

## Mechanics that respect the repo rules

Do not reach for `git stash`, `git reset`, or `git checkout -- <file>` to clear the working
tree here: none of the three is run, whatever the purpose, since what they overwrite was never
in git and nothing gets it back. What to do instead depends on whose checkout holds the edits.

**A worktree in which you alone run git**, on the branch the edits belong on: commit them
there, then `git merge --no-commit --no-ff origin/<base>`, which stops before the commit even
where git finds no conflict. Conflict markers show only the entries git could not combine:
resolve those as a concept union, review the whole of every memory file that both sides changed,
then commit (`commit-and-push`, `references/before-a-merge-commit.md`). This is the path that surfaces the divergence for
hand-merge rather than hiding it behind a silent auto-merge. The
coordination worktree is this case for the one seat that runs git in it.

**The primary checkout, or any other that seats share:** never switch its branch or start a
merge in it. Carry the edits as a patch to the worktree that holds the
branch they belong on:

```bash
git diff --binary HEAD -- <paths> > <patch>   # in the checkout that holds the edits
git apply --3way <patch>                      # in the worktree
```

- Never copy a tracked file over: the copy removes, with no conflict, every entry the branch has
  gained since the other checkout's commit.
- An untracked file is not in the patch. Copy it only where the worktree holds no file of that name,
  tracked or untracked; where it holds one, write the union by hand.
- Exit 1 with conflict markers means that both sides changed one place: resolve it as a concept
  union.
- Exit 1 with "does not match index" means that nothing was applied, whatever else git printed:
  the worktree has an uncommitted edit in that file. Where the file is a shared record, commit it
  there by path first, then apply the patch again. Otherwise wait for its writer.
- Before the commit, read every removed line of `git diff HEAD -- <paths>` in the worktree. Each
  must be a removal that the edits meant.

The edits also stay where they were. Once they have landed, [the standing
grant](../../../../.agent/skills/change-custody/commit-and-push/references/when-files-move-or-go.md#to-clear-a-path-that-the-default-branch-already-holds) says how a proven path is cleared.
