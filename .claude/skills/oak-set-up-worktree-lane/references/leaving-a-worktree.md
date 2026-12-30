# Set Up Worktree Lane: leaving a worktree

Read this before you remove a worktree or scratch files or delete a branch, here or on the remote, and when you take stock of them.
Part of [the `set-up-worktree-lane` skill](../SKILL.md).

**A job is not done while its worktree, its branches or its scratch files are still there.** The human engineer, 30 December 2026:
"worktrees must be deleted when their work is merged or deliberately abandoned. The same for branches, local and remote.  Scratch
files must be deleted when they are no longer needed. This isn't something you need permission for, it's something I require that
happens". So whoever merges or abandons the work clears up in the same step, and asks nobody. Work is abandoned only when somebody with
the standing has said so in a place that can be cited, and no branch goes before what the human engineer asked for on it is on the
default branch. The proofs on this page say when a thing may go. They are no reason to leave it. A thing that fails one is named in the
hand-back, with the proof that it lacks. The Lead Coordinator or, where none runs, whoever started the job then has what is missing
landed, or asks the human engineer.

**No branch is only on this computer, ever.** The human engineer, 30 December 2026: "no branch on this computer is only on this
computer, ones we keep are pushed and in a PR, ones we do not keep are deleted. That applies to branches whether they are in a
worktree or not. Worktrees must be deleted once they are no longer being used. All of this is always true." So:

- **Decide for each branch: do we mean to merge it?** If yes, push it and open its pull request in the same step. If no, land what is
  worth keeping, have somebody with the standing abandon the rest in a place that can be cited, and delete it in the same step.
- **Push nothing that is not meant to merge.** "Anything pushed, including earlier, that we never intended to merge is a failure and
  should not have happened." A push is no backup.
- **The aim is always no unpushed branch and no open pull request,** "with tripwires when that exceeds one unpushed branch or one open
  PR per Coordinator". Past that, start nothing: clear first.
- **Count branches, and not worktrees.** `git worktree list` does not show a branch that has none. In each clone, list every local
  branch with `git for-each-ref refs/heads`, the default branch left out by its name, and for each run `git rev-list --count <branch> --not --remotes=origin`. Any
  number but 0 is work to look at: not pushed, or landed by a squash, which the comparison below settles. At 0, `git ls-remote origin
  refs/heads/<branch>` must still show the branch, and `gh pr list --head <branch> --state open` its pull request; else it goes by the
  proofs below.

A pushed branch is no safe place for work. Work is safe once it is pushed and in a pull request, and complete once it is merged. So
work in a worktree or a branch is made safe in that way or, where it is of no use, deleted by the proofs on this page. Only the
human engineer excuses a session from completing, by name, for that session, with his reason. A checkout that was only read holds no
work and needs no pull request.

**What is left to do stands in a tracked record before the lane closes,** the plan or the thread's record, and the closing message
points there: a pointer that only the lane or a message held is lost with it.

**Take stock at a close, at the start of a drain and, as the Lead Coordinator, about every three hours of active work.** List the
worktrees, every local branch as above, and the scratch folders. What is proven goes there and then, by a delegate where the role does not remove by its
own hand. Report those that are idle or named by no record. That a record names one makes it known, and not safe.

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
  branch, local or remote, once it is explicitly abandoned.

**Name the ignored files, each time, in the same command as the removal,** with `git status --porcelain --ignored`: the removal
deletes them and ends well. Say what becomes of each:

- an `.env.local` that `pnpm agent-tools:worktree-env` reports as `kept (same)` may go (run it again where it prints `copied`), and
  any other is left to the human engineer;
- data goes where its own workflow can fetch it again;
- build output goes by its folder's name (`node_modules/`, `dist/`, `.turbo/`);
- every other ignored folder is listed entry by entry, links included: `find <dir> -type f -o -type l`.

**Then** `git worktree remove <path>`, never with `--force`; `git worktree prune` for entries whose folder is gone; and the plain
deletion of the local branch.

**Where the session that made a worktree or a branch has ended,** it goes by the same proofs, and the Lead Coordinator sees to it. Where
none runs, whoever takes stock does. Look first in the live sessions, the claims and the records for a holder: a paused piece has one.
An ignored file there that you cannot show to be held elsewhere, or made again by a command, keeps the worktree.

**Never touch** what fails a proof, a lane that is active, or what another live session holds. Whatever is outside these proofs and the cases on this page goes only at the human engineer's word.

**Where he has decided not to merge something,** its worktree goes too, once its status is empty and its ignored files are named.
His decision is the abandonment: its branches go in the same step, here and on the remote, once what is worth keeping has landed.

**The worktree that your session is in goes last.** Finish every git act first, the proofs and the deletion of other branches
included: afterwards every git command is refused, and what was not proven by then cannot be. Remove it from a script that has
first changed folder. Its own branch is the exception, since git and `merge-bot retire` both refuse to delete a branch in use:
write the proof down first, and leave its deletion, here and on the remote, to a session outside.

## A dirty worktree, path by path

A worktree of your own, or of a session that has ended, with changed files may go as well, once every path that its status lists is proven: the same on the freshly
fetched default branch, landed there and since revised, or kept in a tracked home. Show the proof for each path in a table. One path
without proof keeps the whole worktree out: the one that nobody proved may be the only copy.

Clear each proven path as [the human engineer's standing
grant](../../../../.agent/skills/change-custody/commit-and-push/references/when-files-move-or-go.md#to-clear-a-path-that-the-default-branch-already-holds)
says, one path at a time, and in no other way. The commands that are blocked stay blocked: `restore`, `checkout --`, `reset`,
`stash drop`, `clean`. A path that those steps do not empty, or of a kind that they do not name, is reported with its proof, and
nothing is improvised. Then take both proofs above afresh, with the ignored files, and remove the worktree without `--force`.

## A remote branch goes in two cases

In each of the two it goes, and is not left lying. Delete a remote branch only when its content is in the default branch already, or when somebody with the standing to abandon it has
said so in a place that can be cited. The human engineer, 22 December 2026: "Bots should be able to delete remote branches, but
should only do so in two circumstances, their content is already in the default branch, or they are explicitly abandoned". Your own
view that it is of no use is neither: then you leave it, and report it.

- **First assess each one yourself,** at its freshly fetched tip and with the records of an earlier assessment: merged, wanted or
  not wanted. That it exists is no reason to merge it, and none to keep it. A wanted one gets its pull request before any new work.
  Another agent's goes to its owner or, if their session has ended, to the Lead Coordinator, with your assessment.
- **Its tip is on the default branch, or is exactly the head of a merged or closed pull request:**
  `pnpm agent-tools merge-bot retire --branch <name>`. If that pull request was not merged into the default branch, add
  `--abandoned-by "<where it was said>"`. First look whether the branch holds something the human engineer asked for: no program can.
- **The command refuses for want of a proof:** with a recorded comparison that proves the content, or with the citation, one delete
  through the API as the bot, for that branch alone, its tip recorded first and read again just before. A tip that has moved stops it.
  Read back that it is gone. Any other refusal stands.
- **A branch that never had a pull request** takes its commits from the remote with it. First prove that the content is held
  elsewhere, or record that the loss is accepted.
- **No tag or other branch keeps what will not merge.** What is worth keeping is landed, and the rest goes.
- **Never by a push.** A person may delete by a push, under their own sign-in.

## Scratch files

**What a job wrote into a scratch folder goes before the job ends:** copies of repositories, installed packages, build output, logs and
drafts. Only the job that made them knows what they are, and nobody can tell later.

1. **Keep first what somebody will need:** a finding goes into its record, a script that may be useful again into the repository's
   scratchpad, and evidence that a record cites onto a branch.
2. **Look into each copy of a repository** for commits, stashes and changed files that no other place holds. What is worth keeping
   is landed. Commits and changes made only to try something, such as a planted fault, may go. Any other that is not landed keeps the copy.
   Of a linked worktree, use `git worktree remove`.
3. **See that nothing uses it:** no open file, no program that works in it, no running agent whose brief names it, and no hand-back that
   points to it and has not been acted on. Such files go to whoever started the job, who removes them.
4. **Remove exactly those paths,** each named in full, inside your own scratch folder or that of a session that has ended, plainly and never by force. Never remove by a
   pattern, through a link, or a folder that holds every session's folders. What a guard or the settings refuse stays refused: name it
   in the hand-back.

The Lead Coordinator sees to the scratch files of a session that has ended, by these four steps. Where none runs, whoever takes stock
does.

A linked worktree is better than a copy: it costs less, and one command takes it away.
