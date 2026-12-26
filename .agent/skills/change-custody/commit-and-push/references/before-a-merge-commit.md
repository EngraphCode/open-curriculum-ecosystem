# Commit And Push: before a merge commit

Read this before `git merge` or `git pull`, and before you commit a merge, in any checkout. It is part of [the skill
`commit-and-push`](../SKILL-CANONICAL.md), whose Invariants hold here too.

## What you never do here

- **Never rebase, pushed or not,** whatever a handover or a plan says. What comes in from the default branch is merged. Its
  shared history is kept.
- **Make no merge on the default branch,** but the fast-forward that Invariant 2 names, and no other commit there.
- **Do nothing that can lose work:** no stash, reset, restore, clean, amend or forced push, and no checkout of a path,
  to clear the way for a merge, to get out of one or for any other purpose, pushed or not, and whatever proof there is
  that it is safe. Commit your own work first. If somebody else's changes are in the way, stop and tell them; in a
  shared checkout only the human engineer clears them away, so say it to him once. Only the human engineer's express
  word for that one act changes this. That he wants the result is not that word, and no word opens an amend, or a forced
  push to the default branch.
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

1. `git fetch origin`, then look before you merge:
   - `git log --oneline origin/<default branch>..HEAD` lists your commits, and with the two ends exchanged what landed
     there since.
   - `git merge-tree --write-tree HEAD origin/<default branch>` tries the merge and changes nothing here.
   - Judge by the conflicts and the content, and not by the number of files: a short list can hide a changed signature.
     With 100 changed files on either side, ten conflicts, or a core interface rebuilt, use `complex-merge`.
   - What comes from the upstream of a fork goes by section 6 of `.agent/reference/cross-fork-integration.md`, however small.
   - Told to rebase? If you hold the commits that are needed already (`git merge-base --is-ancestor <commit> HEAD` exits
     0), go on without, and say how far the branch is ahead or behind. If not, merge.
2. `git merge --no-commit --no-ff origin/<default branch>`. It stops before the commit, so that the
   message is checked and the staged list is read as for any commit.
3. Resolve each conflict, and add each file that you resolved, by name. Add a file again by name after every later
   change to it, or that change stays out. Shared records that both sides changed go through `semantic-merge`, conflict
   or none: git can join them wrongly in silence. A large merge is made by `complex-merge`.
4. Read what is staged, its content and not only its names: `git status`, `git diff --cached --stat`, `git diff --cached`.
   Each path must belong to the merge. If one does not, stop and ask whose it is.
5. See that the merge is still under way: `git rev-parse -q --verify MERGE_HEAD` prints a commit. If it prints nothing,
   stop: a commit now would have one parent, and the merge would be lost from the history.
6. Write the message to your own file, and run the message check on it.
7. `git commit -F <message-file>`, with no path. Add `--author`, as step 6 of the main page says, if
   `git var GIT_AUTHOR_IDENT` does not name the person. The hooks run as for any commit. Edit nothing until they end.
8. Prove the two parents: `git rev-list --parents -n 1 HEAD` prints three ids, the commit and its two parents.
9. Before you push, look for [what git does not show](#what-git-does-not-show).

**If it landed with one parent,** undo nothing. The commit stays, and a further merge commit on top brings in the missing
parent.

## What git does not show

- **A merge with no conflict can still break the build:** an import of a file that the other side deleted, a call by an
  old signature, a missing new parameter. The commit hook runs only the light checks. The push hook's full check is the
  verdict on the merge, so push before you build on it, unless your role or brief holds the push. Run no check by hand
  for it, with one exception: where no push is coming yet and a decision or further work rests on the merge, run the type
  check. Then say in your hand-back that nothing has checked the merge as a whole.
- **Two records or plans with the same number** merge in silence. Look for them.
- **Sentences that the other side made false** show no conflict either, whatever the size of the merge. If a fact
  changed (a shape, a field, a version, a count, a command), take the search words from what the change claims and from
  what it replaces. Correct, narrow or archive each text that you find, in a commit of its own, and add a dated line to
  a dated record. The method is in `.agent/reference/pre-merge-analysis.md`, section 4i.
