# Set Up Worktree Lane: leaving a worktree

Read this before you remove a worktree or delete a branch, here or on the remote, and when you take stock of either. Part of [the
`set-up-worktree-lane` skill](../SKILL.md).

A pushed branch is no safe place for work. Work is safe once it is pushed and in a pull request, and complete once it is merged. So
work in a worktree or a branch is made safe in that way or, where it is of no use, deleted by the proofs on this page. Only the
human engineer excuses a session from completing, by name, for that session, with his reason. A checkout that was only read holds no
work and needs no pull request.

**What is left to do stands in a tracked record before the lane closes,** the plan or the thread's record, and the closing message
points there: a pointer that only the lane or a message held is lost with it.

**Take stock at a close, and at the start of a drain.** List the worktrees and the branches, and report those that are idle, merged
or named by no record. That a record names one makes it known, and not safe.

## What is proven goes

Remove your own worktrees and local branches without asking, and do remove them, once both proofs hold for each:

1. **Its status is empty:** `git status --porcelain` prints nothing in the worktree.
2. **Its work is on the freshly fetched default branch:** `git merge-base --is-ancestor <HEAD> origin/<default>` exits 0. After a
   squash, or where later work replaced it, a comparison file by file takes the place of that, written down before the removal.

**Proof by content** is never a count of commits or lines, which misleads both ways:

- Check each added line against the default branch's copy of the same file.
- Look for the rest by five-word windows, in that file and the wider tree, since a text may have been wrapped anew.
- Read each line still missing against the decision that replaced it.
- What is worth keeping and not there is landed first. What is not worth keeping goes only at the human engineer's word or, for a
  remote branch, once it is explicitly abandoned.

**Name the ignored files, each time, in the same command as the removal,** with `git status --porcelain --ignored`: the removal
deletes them and ends well. Say what becomes of each:

- an `.env.local` that `pnpm agent-tools:worktree-env` reports as `kept (same)` may go (run it again where it prints `copied`), and
  any other is left to the human engineer;
- data goes where its own workflow can fetch it again;
- build output goes by its folder's name (`node_modules/`, `dist/`, `.turbo/`);
- every other ignored folder is listed entry by entry, links included: `find <dir> -type f -o -type l`.

**Then** `git worktree remove <path>`, never with `--force`; `git worktree prune` for entries whose folder is gone; and the plain
deletion of the local branch.

**Never touch** what fails a proof, a lane that is active, or another agent's worktree, though it lies idle and its content is on the
default branch. Whatever is outside these proofs goes only at the human engineer's word.

**Where he has decided not to merge something,** its worktree goes too, once its status is empty and its ignored files are named.
Its branches stay until they may be deleted.

**The worktree that your session is in goes last.** Finish every git act first, the proofs and the deletion of other branches
included: afterwards every git command is refused, and what was not proven by then cannot be. Remove it from a script that has
first changed folder. Its own branch is the exception, since git and `merge-bot retire` both refuse to delete a branch in use:
write the proof down first, and leave its deletion, here and on the remote, to a session outside.

## A dirty worktree, path by path

A worktree of your own with changed files may go as well, once every path that its status lists is proven: the same on the freshly
fetched default branch, landed there and since revised, or kept in a tracked home. Show the proof for each path in a table. One path
without proof keeps the whole worktree out: the one that nobody proved may be the only copy.

Clear each proven path as [the human engineer's standing
grant](../../../../.agent/skills/change-custody/commit-and-push/references/when-files-move-or-go.md#to-clear-a-path-that-the-default-branch-already-holds)
says, one path at a time, and in no other way. The commands that are blocked stay blocked: `restore`, `checkout --`, `reset`,
`stash drop`, `clean`. A path that those steps do not empty, or of a kind that they do not name, is reported with its proof, and
nothing is improvised. Then take both proofs above afresh, with the ignored files, and remove the worktree without `--force`.

## A remote branch goes in two cases

Delete a remote branch only when its content is in the default branch already, or when somebody with the standing to abandon it has
said so in a place that can be cited. The human engineer, 22 December 2026: "Bots should be able to delete remote branches, but
should only do so in two circumstances, their content is already in the default branch, or they are explicitly abandoned". Your own
view that it is of no use is neither: then you leave it, and report it.

- **First assess each one yourself,** at its freshly fetched tip and with the records of an earlier assessment: merged, wanted or
  not wanted. That it exists is no reason to merge it, and none to keep it. A wanted one gets its pull request before any new work.
  Another agent's goes to its owner, with your assessment.
- **Its tip is an ancestor of the default branch:** `pnpm agent-tools merge-bot retire --branch <name>`.
- **Otherwise,** with a recorded comparison that proves the content, or with the citation: one delete through the API as the bot, for
  that branch alone, its tip recorded first and read again just before. A tip that has moved stops it. Read back that it is gone.
- **A branch that never had a pull request** takes its commits from the remote with it. First prove that the content is held
  elsewhere, or record that the loss is accepted.
- **To keep a history without landing it,** push an annotated tag that says why:
  `git tag -a preserve/<name> <tip> -m "<why it is kept>"`. The branch still goes only in one of the two cases.
- **Never by a push.** A person may delete by a push, under their own sign-in.
