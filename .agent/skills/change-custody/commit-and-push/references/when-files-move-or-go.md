# Commit And Push: when files move or go

Read this when the change renames, deletes or stops tracking a file. It is part of
[the skill `commit-and-push`](../SKILL-CANONICAL.md), whose Invariants bind here too.

## What you never do here

- **A change that you did not make is somebody else's.** Before you move or delete a file, read its difference, its age and
  whose it is. That git ignores a folder does not make it yours. If the file holds edits of somebody else's, leave it and
  tell them.
- **Never force a removal.** Where `git rm` stops at a file, that file holds work that is in no commit. Leave it, and find
  out whose it is. What a guard refuses is not done another way, by hand included, unless the refusal itself names that way
  for your case.
- **Do nothing that can lose work:** no stash, reset, restore, clean, rebase, amend or forced push, and no checkout of a
  path, to bring back a file, to undo a move or for any other purpose, pushed or not, and however safe it looks. Undo a move
  that is not committed by moving the file back. Undo a commit with `git revert`, on your own branch. Only the human
  engineer's express word for that one act changes this. That he wants the result is not that word, and no word opens an
  amend, or a forced push to the default branch.
- **A file that you did not mean to make** is not deleted unasked, even if you made it. Name it, with its path and how it
  came there, and ask.

## Which path each command names

| What you did | The add names | The commit names |
| --- | --- | --- |
| `git mv <old> <new>` | The new path alone | Both paths |
| `git rm <file>` | Nothing | The path that has gone |
| `git rm --cached <file>` | Nothing | **No path at all** |

- **An add that names the old path fails,** since nothing is there. Commit only once the add has succeeded.
- **A commit that names only the new path keeps the old file too.**
- **Other files of the same piece** are added and named as always.

## A move does not stage later edits

`git mv` stages the file as git last had it. What you changed on disk before or after the move is not staged, and `RM` in
the short status shows it. So add the new path after the last edit, and read `git show HEAD:<new path>` once it is
committed.

## To stop tracking a file that stays on disk

While the file is on disk, a commit that names it keeps it tracked, even where `.gitignore` lists it. So this commit names no
path, and it takes all that is staged, whoever staged it.

1. Commit any other staged work of your own first, by name. The untracking stays staged.
2. Read `git diff --cached --name-status`. It must hold nothing but your change.
3. If it holds somebody else's work, do not commit. Wait until they have committed, or untrack the file in a worktree of
   your own.
4. Nobody else may run git here until your commit ends.
5. Run the message check, then `git commit -F <message-file>`.

## Read it back

`git show --stat --summary` names each rename and each deletion. See that no old file is left, and that none has gone that
you did not mean.
