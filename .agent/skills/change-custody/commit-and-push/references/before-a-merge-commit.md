# Commit And Push: before a merge commit

Read this before `git merge` or `git pull`, and before you commit a merge, in any checkout. It is part of [the skill
`commit-and-push`](../SKILL-CANONICAL.md), whose Invariants bind here too.

## What you never do here

- **Never rebase, pushed or not,** whatever a handover or a plan says. What comes in from the default branch is merged. Its
  shared history is kept.
- **Make no merge on the default branch,** and no other commit there.
- **Do nothing that can lose work:** no stash, reset, restore, clean, amend or forced push, and no checkout of a path, to
  clear the way for a merge, to get out of one or for any other purpose, pushed or not, and however safe it looks. Commit
  your own work first. If somebody else's changes are in the way, stop and tell them. Only the human engineer's express word
  for that one act changes this. That he wants the result is not that word, and no word opens an amend, or a forced push to
  the default branch.
- **Skip no hook, by any means, and never propose it.** Git refuses to commit part of a merge, and that refusal is no reason
  to skip one. Only the human engineer starts that, and his word holds for that one commit or push alone. A standing ruling
  of his holds only in its exact scope, and only by the means that it names (`HUSKY=0`, never `--no-verify`). Then every
  check that the ruling names in the hooks' place blocks the commit.
- **Do not leave a merge half made** at a close or a handover, and do not commit one with a conflict unresolved.

## Why this commit names no file

Git will not commit part of a merge, so the commit takes all that is staged, whoever staged it. Anything else that is staged
goes in under your message. So two things must hold first:

- **Only you run git in this checkout** until the commit ends. Merge in the worktree that holds your branch. In the
  coordination worktree, only the seat that runs git there makes the merge.
- **Nothing is staged and nothing of yours is uncommitted** before you begin. Read
  `git --no-optional-locks status --short`.

## The steps

1. `git fetch origin`, then `git merge --no-commit --no-ff origin/<default branch>`. It stops before the commit, so that the
   message is checked and the staged list is read as for any commit.
2. Resolve each conflict, and add each file that you resolved, by name. Add a file again by name after every later change to
   it, or that change stays out. Shared records are resolved by `semantic-merge`, and a large merge is made by
   `complex-merge`.
3. Read what is staged, its content and not only its names: `git status`, `git diff --cached --stat`, `git diff --cached`.
   Each path must belong to the merge. If one does not, stop and ask whose it is.
4. See that the merge is still under way: `git rev-parse -q --verify MERGE_HEAD` prints a commit. If it prints nothing, stop:
   a commit now would have one parent, and the merge would be lost from the history.
5. Write the message to your own file, and run the message check on it.
6. `git commit -F <message-file>`, with no path. Add `--author`, as step 6 of the main page says, if
   `git var GIT_AUTHOR_IDENT` does not name the person. The hooks run as for any commit. Edit nothing until they end.
7. Prove the two parents: `git rev-list --parents -n 1 HEAD` prints three ids, the commit and its two parents.

**If it landed with one parent,** undo nothing. The commit stays, and a further merge commit on top brings in the missing
parent.

The commit hook runs only the light checks. The push hook's full check is the verdict on the merge, so push before you build
on it, unless your role or brief holds the push.
