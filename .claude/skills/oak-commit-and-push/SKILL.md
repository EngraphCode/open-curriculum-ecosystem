---
name: oak-commit-and-push
description: Commit finished work, push it, and mend what a check refuses, on GitHub too. Use before every commit or push, and when one is refused, warned about, stuck or cut off. Not for opening or merging a pull request (pr-lifecycle).
---

<!-- Generated from `.agent/skills/change-custody/commit-and-push/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Commit And Push

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

- **Use when**: a commit or a push is about to be made, or one was refused, warned about, stuck or cut off, in any checkout.
- **Not for**: opening, describing, reviewing or merging a pull request (`pr-lifecycle`), or making a worktree (`set-up-worktree-lane`).
- **Right looks like**: one whole piece in one commit, its files named, its hooks passed, and both the commit and the remote branch read back.
- **Wrong looks like**: somebody else's edits under your message, finished work in no commit, or a refusal worked round.

**On a cloud host, read that host's own page before anything else is done.**
[Only in this repository](#only-in-this-repository) says how to tell. The Invariants bind there too.

## Invariants

1. **Do nothing that can lose work.** No stash, reset, restore, clean, rebase, amend or forced push, and no checkout of a
   path, whatever the purpose, pushed or not, and however safe it looks.
   - The guard misses some forms, banned all the same: `git reset HEAD` with no file is one.
   - To compare, use `git show <commit>:<path>` or a second worktree.
   - Undo only lines that you know you wrote, by editing them out.
   - Mend a commit with a new one. Undo one with `git revert`, on your own branch.
   - Only the human engineer's express word for that one act changes this. That he wants the result is not that word.
   - No word opens an amend, or a forced push to the default branch.
2. **Make no commit of any kind on the default branch,** a merge and a cherry-pick included.
   - Keep commits that you find there with `git fetch origin`, then `git branch <name> main`. Land what is wanted from that
     branch by a pull request, merged with a merge commit. Then local `main` fast-forwards.
   - Never push them from the default branch, and discard none that is not proved on the default branch without the human
     engineer's word.
3. **Skip no hook, by any means, and never propose it.** Only the human engineer starts that, and his word holds for that
   one commit or push alone. A standing ruling of his holds only in its exact scope, and only by the means that it names
   (`HUSKY=0`, never `--no-verify`).
   - Where a ruling lets hooks not run, every check that it names in their place blocks each commit.
   - If you cannot mend a refusal, report it, make no commit or push, and go on only with work that needs neither.
4. **A change that you did not make is somebody else's.** Do not commit, move, unstage, undo or tidy it. If it blocks a
   git act in a shared checkout, stop and say so once: only the human engineer clears it away. Just before you write
   over, move or delete a whole file, read its live difference. There are three exceptions:
   - Shared records, which [Only in this repository](#only-in-this-repository) names.
   - A fault that a check names in a file that nobody is changing now: mend it, and tell its owner. If that file also holds
     their uncommitted edits, mend it on disk and do not commit it.
   - A file whose session, or the human engineer, has given a yes that you can quote. Silence is none. For a closed
     session, whoever was handed its lane, by it, the Coordinator or him, speaks; where nobody was, ask him, and until
     then leave the file and name it. First see that nobody is writing it now.
5. **Do not touch git's lock file:** do not remove it or wait on it, and do nothing to the process that holds it.
   - If a process holds it, wait for that process to end. If none does, try once more.
   - If it is still locked, or the process hangs, take it to a person.
   - Only the human engineer may allow its removal, asked anew for each lock, once you have shown that no git process runs.
6. **What a check or a guard refuses is not done another way,** by hand included, unless the refusal itself names that way
   for your case.
   - Report it, and go on with what does not need it. The same holds if the tool that commits or pushes breaks.
   - A route that loses nothing, such as a merge in place of a rebase, is no way round.
   - No check is loosened or switched off to get through. Never propose to narrow a check to the staged files.
   - A command that mends the whole repository runs only while no live peer's file that it covers is uncommitted.
7. **Stage no secret, key or bulk download,** and no `.env` file but `.env.example`.
8. **In the acts of this skill, write nothing on GitHub under a person's name where a bot stands for us.** If the bot
   fails, stop and say so.
9. **Delete no remote branch by a push.**
10. **When the human engineer says stop, pause, hold or freeze,** commit and push nothing until he lifts it. If he named one
    thing, this holds for that alone. No timer and no other agent lifts it. `start-right`, line 10, says what else stops.
11. **Mark no breaking change in the message:** not `BREAKING CHANGE` in any letter case, with a space or a hyphen, and no
    `!` before the header's colon. Describe such a change in the body, in other words. A major version is a person's
    decision.

## Workflow

1. **Choose the moment.** Commit each piece when it is whole and its own tests pass, before you begin the next. You need
   nobody's word for each commit.
   - At a close, a handover or a freeze that a Coordinator calls, commit unfinished work too, unless Invariant 10 holds, and
     say in the message what is missing, but never a half-made merge.
   - At no other time commit an unfinished piece, not even because the host complains of uncommitted files.
   - No file stays untracked by agreement: commit it, and push as step 9 says, or `.gitignore` covers it.
2. **Work in the worktree that holds your branch.** The primary checkout stays on the default branch.
   - If your change is there, make your part of it again in a worktree, and leave the original until the change has merged.
   - If you have no worktree, make one with `set-up-worktree-lane`, whose install brings the hooks.
   - In the coordination worktree one seat at a time runs git. If that is not you, run none, and name your files to that
     seat.
3. **Read what the commit will hold,** each read in its own call: the branch and `git log -1`,
   `git --no-optional-locks status --short`, `git diff HEAD -- <paths>`, `git diff --cached --name-only`, and each new file.
   - If anything is not as you left it, decide again what the commit holds.
   - After a scripted change, see that it ended with no error, and read the whole list of files that it touched.
   - Two files that a check reads together go in one commit, and a new file goes before or with the file that links to it.
4. **Write the message to a file that only you use,** in your own scratch folder, never
   `.git/COMMIT_EDITMSG`, and in a command of its own: a refused command drops the rest of its chain.
   - The header is `type(scope): subject`, at most 100 characters. The subject starts in lower case and has no full stop.
   - After a blank line, the body says why the change exists, and all that it does, in lines of at most 100 characters. No
     line opens with one word and a colon, or holds `PR #170`: write `pull request 170`.
   - After a blank line, the last line is `Co-Authored-By: <name> <email>`.
   - Run [the message check](#only-in-this-repository) on the file, and commit only when that has passed.
5. **Name each file, in the add and again in the commit:** `git add -- <each file>`, then
   `git commit -F <message-file> -- <each file>`.
   - Never `-A`, `--all`, `.`, `-u`, `:/`, a folder or `commit -a`, though the guard passes some of these.
   - So named, a file is taken whole from disk, whatever you staged.
   - After `git mv`, add the new path alone, and name both paths in the commit.
   - **Only a merge, a commit that stops tracking a file, or the patch in [When others' changes lie
     here](../../../.agent/skills/change-custody/commit-and-push/references/when-others-changes-lie-here.md) names no file.** It takes all that is staged, whoever staged it. So
     first read the whole staged list: it must hold nothing else.
   - For many files, give both commands a list that you have read, with `--pathspec-from-file`.
6. **Check whose names it carries.** Where a bot stands for us, the author is the person and the committer is the bot. If
   `git var GIT_AUTHOR_IDENT` does not name the person, pass `--author`, with the name and address that
   `git config user.name` and `git config user.email` print, once you have seen that they are the person's.
   A wrong committer: step 2 of `set-up-worktree-lane`. Never make up an identity. A wrong name in a pushed commit stays.
7. **Let the hook check.** Never run the gates by hand, before the commit or push or beside it. Formatting and linting
   your own files by name as you write them, the tests of your own piece, and the message check are not that.
   - Do not edit in that worktree until the hook ends.
   - Make one commit in each command, and read its result before the next `git add`. After a refusal the files stay staged,
     and a later commit that names none takes them.
8. **Read the commit back,** with `git log -1` and `git show --stat`, before you say that it is made, and after any refusal
   or interruption, since it may have landed.
9. **Push only what you have seen work.** That it compiles, lints, or passes tests that do not run the change, is no
   proof.
   - Commit unfinished work that does not run, and do not push it. Your report names the commit.
   - Where only GitHub can show that one part works, see the rest work here, and say beforehand which check will show that
     part. If nothing can show it, do not push.
   - Push the first commit at once, unless your role or brief holds the push. After that, push at a boundary of the work: a
     close, a handover, a review round answered, or readiness to merge.
   - Where GitHub runs the full check in place of your push hook, push again only after that check has passed or failed on
     your last head. A cancelled one gives no result. Never report a result for a head that has been replaced.
   - The tree is clean first.
   - Run [the push](#only-in-this-repository) as the host's own background task, never cut loose in the shell (`& disown`),
     with no time limit of your own. Edit nothing there until it ends.
   - Then read the remote branch back.
   - A first push needs its draft pull request at once, by `pr-lifecycle`.

## Which Page, And When

Read the page whole, before you act.

| Read | When |
| --- | --- |
| [When a check refuses](../../../.agent/skills/change-custody/commit-and-push/references/when-a-check-refuses.md) | A commit, a push or the message check was refused or warned, a check on GitHub is red, or the human engineer lets you skip a hook |
| [When others' changes lie here](../../../.agent/skills/change-custody/commit-and-push/references/when-others-changes-lie-here.md) | The status, the difference or the staged list shows a change that you did not make |
| [Before a merge commit](../../../.agent/skills/change-custody/commit-and-push/references/before-a-merge-commit.md) | Before `git merge` or `git pull`, and before you commit a merge |
| [When git gives no answer](../../../.agent/skills/change-custody/commit-and-push/references/when-git-gives-no-answer.md) | Git reports a lock; a commit or a push hangs or was cut off; or a commit landed on the wrong branch, or with content or parents that you did not stage |
| [When files move or go](../../../.agent/skills/change-custody/commit-and-push/references/when-files-move-or-go.md) | The change renames, deletes or stops tracking a file, or undoes many; or you clear a path that the default branch holds |
| [When you commit records or the Practice](../../../.agent/skills/change-custody/commit-and-push/references/when-you-commit-records-or-the-practice.md) | The commit holds a file under `.agent/memory/` or `.agent/state/`, or makes a part of the Practice more general |
| [On ChatGPT Work cloud](../../../.agent/skills/change-custody/commit-and-push/references/on-chatgpt-work-cloud.md) | The host is ChatGPT Work cloud, before anything else on this page |

**When you send another agent here, give it the path of this page, and never an inner page alone.**

## Done When

- `git show --stat` lists the files of your piece and no other, and its hooks ran, or the ruling's checks did.
- No finished piece of yours is outside a commit.
- The remote branch is at your commit, unless your role or brief holds the push or the work does not run yet.

## Only in this repository

- **Which host this is:** `bash .agent/setup/is-chatgpt-work-cloud.sh` exits 0 on ChatGPT Work cloud, and
  `bash .agent/setup/is-claude-cloud.sh` on Claude cloud. An exit of 1 means only "not this one", and any other is a fault
  that stops you. On Claude cloud every hook runs; where one cannot, follow
  [its own policy](../../../.agent/claude-harness-integrations/cloud-environment.md#git-hook-policy-for-claude-cloud-sessions-husky0).
- **The message check:** `pnpm agent-tools:check-commit-message -F <file>`. The types are `build`, `chore`, `ci`, `docs`,
  `feat`, `fix`, `perf`, `refactor`, `revert`, `style` and `test`.
- **The push:** `pnpm agent-tools merge-bot push --branch <name>`, never a plain `git push`. Only where the checkout has
  no bot is it the person's own sign-in. Where the checkout that pushes holds the comms stream, render its page first,
  and post nothing but heartbeats until the push ends: a message is an edit too.
- **The hooks' own files,** never run by hand: `.husky/`. **Bulk downloads** are in `bulk-downloads/`.
- **Shared records,** under `.agent/memory/` and `.agent/state/`, anybody commits whole, by path, whoever wrote what is in
  them, and apart from code. What `.gitignore` leaves out there is never committed. Before you commit another session's
  untracked file there, first see that nobody is writing it now.
- **When a skill's source has changed,** run `pnpm skills:generate`, and commit the copies with it.
- **The standing rulings on hooks** are three, each only as its own text says: a push of Markdown alone, by phase 1 of
  `pr-lifecycle`; ChatGPT Work cloud; and a hook that cannot run on Claude cloud.
