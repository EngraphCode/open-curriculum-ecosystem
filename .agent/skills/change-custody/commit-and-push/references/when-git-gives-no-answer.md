# Commit And Push: when git gives no answer

Read this when git reports a lock, when a commit or a push hangs or was cut off, or when a commit landed on the wrong
branch, or with content or parents that you did not stage. It is part of [the skill
`commit-and-push`](../SKILL-CANONICAL.md), whose Invariants hold here too.

## What you never do here

- **Do not touch git's lock file.** Do not remove it, and do not wait on it or watch it, in a loop or by hand. Do nothing to
  the process that holds it. Only the human engineer may allow its removal, asked anew for each lock, once you have shown
  that no git process runs.
- **Do nothing that can lose work:** no stash, reset, restore, clean, rebase, amend or forced push, and no checkout of a
  path, whatever the purpose, pushed or not, and whatever proof there is that it is safe. Only the human engineer's
  express word for that one act changes this. That he wants the result is not that word, and no word opens an amend, or
  a forced push to the default branch.
- **Skip no hook, by any means, and never propose it,** because it is slow or gave no answer. Only the human engineer starts
  that, and his word holds for that one commit or push alone. A standing ruling of his holds only in its exact scope, and
  only by the means that it names (`HUSKY=0`, never `--no-verify`). Then every check that the ruling names in the hooks'
  place blocks each commit.
- **What a guard refuses is not done another way,** by hand included, unless the refusal itself names that way for your case.

## Git reports a lock

The add or the commit failed safely, and nothing is broken.

1. Look at the running processes, without touching the lock, and at `git log -1`. The usual holder is another commit, whose
   hooks run for minutes.
2. **If a git process holds it,** wait for that process to end, and never for the file to go. Then commit again, in a
   command of its own.
3. **If none holds it,** try once more, in a command of its own: a short holder may have finished.
4. **If it is still locked, or the process hangs,** leave both as they are. Take it to the Coordinator, or to the human
   engineer where there is none, with what you saw.

A lock that has gone does not mean that the staged list is yours. In a checkout that others use, read the list again before
you commit.

**Shared records that cannot wait** go as a patch, never as copied files, to the worktree that holds their branch, by
`semantic-merge`. In the coordination worktree the seat that runs git commits them.

## A commit or a push hangs, or was cut off

1. **Read whether it landed before you try again:** `git log -1` for a commit, and
   `git ls-remote origin refs/heads/<branch>` for a push. An interrupted one may have landed.
2. **See whether it still runs.** A push runs the full check, and can first wait for another worktree's:
   `pnpm agent-tools:gate-slot status` names who holds the place. An empty log does not mean that it stands still. Look at
   the processes under it, and whether they use the processor.
3. **Do not start a second one while the first still runs,** and edit nothing in that worktree.
4. **If it hangs,** leave it as it is, and take it to the Coordinator, or to the human engineer where there is none, with
   what you saw.

**How a long run is followed.** Start it as the host's own background task, with its output in a file:
`git commit -F <message-file> -- <each file> > <scratch>/commit.log 2>&1`. The host tells you of its end. Then read the exit
code, the whole log, and the commit or the remote branch, each in a call of its own. Never cut a run loose in the shell
(`& disown`), since nothing then tells you of its end. If that has happened, watch for `HEAD` or the remote branch to move.

**A script that opens a time for pushes** closes it on every way out, a refused commit included. Run a copy of the script,
and edit only the source.

## A commit holds what you did not stage

Somebody staged, or began a merge, while your hook ran. **Undo nothing:** the content is as a rule right, and only the
message is wrong. Read `git show --stat` and `git rev-list --parents -n 1 HEAD`, and tell whoever's work it is, with the
commit's id. From then on commit in a worktree of your own.

## A commit landed on the wrong branch

Force nothing: no `git branch -f`, reset or rebase.

**On the default branch:**

1. Keep the commits: `git fetch origin`, then `git branch <name> main`. Never push them from the default branch.
2. Land what is wanted from that new branch by a pull request, merged with a merge commit.
3. Then local `main` fast-forwards: `git merge --ff-only origin/main`. A commit that is not proved to be on the default
   branch is discarded only at the human engineer's word.

**On any other branch:**

1. Keep both tips: `git branch keep-<date>-<name> <tip>`, once for each.
2. Compare both ways: `git log <intended>..<tip>` and `git log <tip>..<intended>`.
3. **If the second is empty and the first holds only your own commits,** move the intended branch forward:
   `git fetch . <tip>:<intended>`, or `git merge --ff-only <tip>` in the worktree where that branch is checked out.
4. **Otherwise** cherry-pick your commits onto the intended branch, in that branch's own worktree.
5. Do not push the other branch. Tell its owner at once which commits are yours, and leave it as it is until they agree
   to move it.
6. Delete each `keep-` branch once every commit on it, another's too, is on the branch that it belongs to.
