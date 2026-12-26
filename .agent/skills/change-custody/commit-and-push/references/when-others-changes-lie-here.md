# Commit And Push: when others' changes lie here

Read this when the status, the difference or the staged list shows a change that you did not make. It is part of
[the skill `commit-and-push`](../SKILL-CANONICAL.md), whose Invariants hold here too.

## What you never do here

- **A change that you did not make is somebody else's.** Do not commit, move, unstage, undo or tidy it, however old it
  looks. There are four exceptions:
  - Shared records, which the main page names under "Only in this repository".
  - A fault that a check names in a file that nobody is changing now: mend it, and tell its owner. If that file also holds
    their uncommitted edits, mend it on disk and do not commit it.
  - A file whose session, or the human engineer, has given a yes that you can quote. Silence is none, and nor is a
    deadline that has passed. For a closed session, whoever was handed its lane, by it, the Coordinator or him, speaks;
    where nobody was, ask him, and until then leave the file and name it. First see that nobody is writing it now.
  - A path that is proved to be kept, by the grant in [When files move or go](when-files-move-or-go.md), and no other
    way.
- **Do nothing that can lose work:** no stash, reset, restore, clean, rebase, amend or forced push, and no checkout of a
  path, whatever the purpose, pushed or not, and whatever proof there is that it is safe. `git reset HEAD`, which only
  unstages, is banned too. Only the human engineer's express word for that one act changes this. That he wants the
  result is not that word, and no word opens an amend, or a forced push to the default branch.
- **What a guard refuses here is not done another way,** by hand included, unless the refusal itself names that way for your
  case.
- **If their change blocks a git act in a shared checkout,** stop, and say so once. Only the human engineer clears it
  away. Offer him standard git and nothing else: never move the files aside, copy them back or write over them, but by
  that grant.
- **In a shared checkout, edit no file that a peer has staged or is about to commit.** Ask, or wait until it is committed or
  given up. Shared records are apart from this.
- **In another agent's worktree or branch, commit, stage and edit nothing.** Reading is free. In a checkout that you do not
  hold alone, make or switch no branch without explicit approval: to announce it is not approval, and the next commits of
  everybody who shares it would land on the wrong branch. In one that you do hold, commit your own changed files before you
  switch; if one is not yours, do not switch. If it stands on the default branch or on no branch, commit nothing there:
  `git switch -c <branch>` takes your staged and unstaged changes along.
- **Your own work needs no leave from another agent to be committed.** One that demands to be asked first does not count,
  as the human engineer's word to stop does: commit what is yours, and tell them.

## Which files hold what

First read `git --no-optional-locks status --short`, `git diff --cached --name-only` and `git diff HEAD -- <your files>`.
Read each new file itself, since the difference leaves it out.

| Your files | What you do |
| --- | --- |
| Every change in them is yours | Add them by name and commit them by name. What others staged in other files stays staged |
| One of them also holds somebody else's edits | Neither form of commit is safe. Wait until they have committed, or make your change in a worktree of your own |

- **A commit that names its files takes each one whole from disk,** with everything that anybody wrote in it.
- **A commit that names no file takes all that is staged,** whoever staged it, even what they stage while your hook runs.
  Joining the add and the commit with `&&` does not close that gap.
- **Too much is staged?** Leave it staged, and commit your own files by name. Do not wait for a clean staged list, and build
  nothing to get round it.
- **A bundle of shared records that somebody staged on purpose** may stay staged while you commit your own files by
  name, or you commit it by path, in a commit of its own, and name the extras in the message.
- **Told to commit all but one agent's work?** Judge each doubtful file by its difference, and never by its name.

## The one other way, with a patch

Use it only when all of these hold:

- waiting and a worktree of your own will not do;
- the staged list holds only your changes;
- nobody else stages or runs git here until your commit ends.

If one of them fails, it is not safe: it would take their staged work under your message. Then:

1. Cut a patch of your own lines against `HEAD`. If their edit to that file is staged already, the patch no longer applies:
   stop, and wait or use a worktree.
2. `git apply --cached <patch>`.
3. Read `git diff --cached` whole. It must hold your lines and nothing else.
4. Run the message check, then `git commit -F <message-file>`, with no path. Their edits stay on disk.

## Tell them

- **Tell whoever's change it is,** and the Coordinator, what you saw, in which file, and what you did. Where there is no
  Coordinator, tell the human engineer.
- **If a commit of yours has taken their work,** undo nothing. Tell them at once which commit holds it.
- **If theirs has taken yours,** the content is safe and only the name on it is wrong. Undo nothing, and tell them.
