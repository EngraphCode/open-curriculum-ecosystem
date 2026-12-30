---
name: oak-commit-and-push
description: Commit finished work, push it, and mend what a check refuses, on GitHub too. Use before every commit or push, and when one is refused, warned about, stuck or cut off. Not for opening or merging a pull request (pr-lifecycle).
---

<!-- Generated from `.agent/skills/change-custody/commit-and-push/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Commit And Push

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

- **Use when**: a commit or a push is about to be made, or was refused, warned about or cut off, in any checkout.
- **Not for**: opening, describing, reviewing or merging a pull request (`pr-lifecycle`), or making a worktree (`set-up-worktree-lane`).
- **Right looks like**: one whole piece in one commit, its files named, its hooks passed, commit and remote branch read back.
- **Wrong looks like**: somebody else's edits under your message, or a refusal worked round.

**On a cloud host, read that host's own page first.** The last part says how to tell. The Invariants hold there too.

## Invariants

1. **Do nothing that can lose work.** No stash, reset, restore, clean, rebase, amend or forced push, and no checkout of
   a path, whatever the purpose, pushed or not, and whatever proof there is that it is safe.
   - Some forms that the guard misses are banned too, such as `git reset HEAD`.
   - To compare, use `git show <commit>:<path>` or a second worktree.
   - Undo only lines that you know you wrote, by editing them out. Never write an old version over a whole file, but by
     the grant on the page about files that move or go.
   - Delete no file that you did not mean to make, even one that you made: name its path, its size and how it came there,
     and ask. Of files that are in no commit, only the drafts that you made on purpose in this session are yours to delete.
   - Mend a commit with a new one. Undo one with `git revert`, on your own branch.
   - Only the human engineer's express word for that one act changes this, or he runs it himself. That he wants the
     result is not that word.
   - No word opens an amend, or a forced push to the default branch.
2. **Make no commit of any kind on the default branch,** a merge and a cherry-pick included.
   - Keep commits that you find there: the page on git giving no answer has the steps. Never push them from the default
     branch, and discard none that is not proved on the default branch without the human engineer's word.
3. **Skip no hook, by any means, and never propose it.** Only the human engineer starts that, and his word holds for
   that one commit or push alone. A standing ruling of his, once recorded, holds only in its exact scope, and only by
   the means that it names (`HUSKY=0`, never `--no-verify`). Every check that it names in the hooks' place blocks each
   commit.
   - If you cannot mend a refusal, report it, make no commit or push, and go on only with work that needs neither.
4. **A change that you did not make is somebody else's.** Do not commit, move, unstage, undo or tidy it, with four
   exceptions:
   - Shared records, named in the last part.
   - A fault that a check names in a file that nobody is changing now: mend it, and tell its owner. In doubt whether it is
     settled, ask its writer first. If it also holds their uncommitted edits, mend it on disk and do not commit it.
   - A file whose session, or the human engineer, has given a yes that you can quote. Silence is none.
     First see that nobody is writing it now. The page on others' changes says who speaks for a closed session.
   - A path that is proved to be kept, by the grant that Invariant 1 names.

   If it blocks a git act in a shared checkout, stop and say so once: only the human engineer clears it away, but for that
   grant. There, edit no file that a peer has staged or is about to commit, shared records apart: ask, or wait. Just before you
   write over, move or delete any whole file, read its live difference.
5. **Do not touch git's lock file:** do not remove it or wait on it, and do nothing to the process that holds it.
   Only the human engineer may allow its removal, asked anew for each lock. The page on git giving no answer has the steps.
6. **What a check or a guard refuses is not done another way,** by hand included, unless the refusal itself names that way
   for your case.
   - Report it, and go on with what does not need it. The same holds if the tool that commits or pushes breaks.
   - A route that loses nothing, as a merge for a rebase, is no way round.
   - No check is loosened, narrowed or switched off to get through.
   - A command that mends the whole repository runs only while no live peer's file that it covers is uncommitted.
7. **Stage no secret, key or bulk download (`bulk-downloads/`),** no `.env` file but `.env.example`, and no original of a
   private recording, also as test data: only a cleaned copy.
8. **In the acts of this skill, write nothing on GitHub under a person's name where a bot stands for us.** If the bot
   fails, stop and say so.
9. **Delete no remote branch by a push,** and otherwise only in the two cases that [leaving a
   worktree](../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md) names.
10. **When the human engineer says stop, pause, hold or freeze,** stop at once: commit and push nothing first, nor until
    he lifts it. If he named one thing, this holds for that alone. No timer or other agent lifts it. What else stops:
    `start-right`, line 10.
11. **Mark no breaking change in the message:** not `BREAKING CHANGE` in any letter case, with a space or a hyphen, and no
    `!` before the header's colon. Describe such a change in the body, in other words. A major version is a person's
    decision.

## Workflow

1. **Choose the moment.** Commit each piece when it is whole and its own tests pass, before you begin the next. You need
   nobody's word for a commit or a push, unless it is held.
   - At a close, a handover or a freeze that a Coordinator calls, commit unfinished work too, unless Invariant 10 holds, and
     say in the message what is missing, but never a half-made merge. At no other time, though a host asks.
   - Leave no check broken, in a commit or on disk, without a named mend under way.
   - No file of yours that is meant to stay is left untracked: commit it, and push as step 9 says, or have `.gitignore`
     cover it.
2. **Work in the worktree that holds your branch.** The primary checkout stays on the default branch. In a
   checkout that you do not hold alone, make or switch no branch without explicit approval. To announce it is none.
   - If your change is there, make your part again in a worktree, and leave the original until that has merged.
   - No worktree? Make one with `set-up-worktree-lane`, which installs the hooks.
   - In the coordination worktree one seat at a time runs git: if not you, run none, and name your files to that seat.
3. **Read what the commit will hold,** each read in its own call: the branch and `git log -1`,
   `git --no-optional-locks status --short`, `git diff HEAD -- <paths>`, `git diff --cached --name-only`, and each new file.
   - If anything is not as you left it, decide again what the commit holds.
   - After a scripted change or an automatic repair, see that it ended with no error, and read all that it touched.
   - Two files that a check reads together go in one commit, and a new file goes before or with the file that links to it.
4. **Write the message to a file that only you use,** in your own scratch folder, never
   `.git/COMMIT_EDITMSG`, and in a command of its own: a refused command drops the rest of its chain.
   - The header is `type(scope): subject`, at most 100 characters. The subject starts in lower case and has no full stop.
   - After a blank line, the body says why the change exists, and all that it does, in lines of at most 100 characters. No
     line opens with one word and a colon, or holds `PR #170`: write `pull request 170`.
   - The last line, after a blank one, is `Co-Authored-By: <name> <email>`.
   - Commit only when the file has passed the message check (last part).
5. **Name each file, in the add and again in the commit:** `git add -- <each file>`, then
   `git commit -F <message-file> -- <each file>`.
   - Never `-A`, `--all`, `.`, `-u`, `:/`, a folder or `commit -a`.
   - So named, a file is taken whole from disk, whatever you staged.
   - After `git mv`, add the new path alone, and name both paths in the commit.
   - **Only a merge, a commit that stops tracking a file, or the patch on the page about others' changes names no
     file.** It takes all that is staged, whoever staged it. So first read the whole staged list: it must hold nothing
     else.
   - For many files, give both commands a list that you have read, each file yours or a shared record, with
     `--pathspec-from-file`.
6. **Check whose names it carries.** Where a bot stands for us, the author is the person and the committer the bot. If
   `git var GIT_AUTHOR_IDENT` does not name the person, or the committer is wrong,
   [who commits](../../../.agent/skills/set-up-worktree-lane/references/who-commits.md) has the cure. Never make up an identity.
7. **Let the hook check.** Never run the gates by hand, before or beside a commit or push, unless a page below orders it
   for your case. Formatting and linting your own files by name as you write them, the tests of your own piece, and the
   message check are not that.
   - Do not edit in that worktree until the hook ends.
   - Make one commit in each command, and read its result before the next `git add`. After a refusal the files stay staged,
     and a later commit that names none takes them.
8. **Read the commit back,** with `git log -1` and `git show --stat`, and after any refusal or interruption, since it
   may have landed.
9. **Push only what you have seen work.** Compiling, linting, or passing tests that do not run the change is no proof.
   - Commit what does not run yet, and do not push it while you mend it. Before you stop, it runs and is pushed with its
     draft, or its branch goes by `leaving-a-worktree.md` of the skill `set-up-worktree-lane`.
   - Where only GitHub can show that one part works, say beforehand which check will. If nothing can show it, do not push.
   - Push the first commit at once, unless your role or brief holds the push. After that, push at a boundary of the work: a
     close, a handover, a review round answered, or readiness to merge.
   - Where GitHub runs the full check in place of your push hook, push again only once it has passed or failed on your
     last head.
   - The tree is clean first. Run the push (last part) as the host's own background task, never cut loose in the shell
     (`& disown`), with no time limit of your own. Edit nothing there until it ends.
   - Then read the remote branch back. A first push needs its draft pull request at once, by `pr-lifecycle`.

## Which Page, And When

Read the page whole, before you act.

| Read | When |
| --- | --- |
| [When a check refuses](../../../.agent/skills/change-custody/commit-and-push/references/when-a-check-refuses.md) | A commit, a push or the message check was refused or warned, a check on GitHub is red, a whole run is needed that no hook makes, or the human engineer lets you skip a hook |
| [When others' changes lie here](../../../.agent/skills/change-custody/commit-and-push/references/when-others-changes-lie-here.md) | The status, the difference or the staged list shows a change that you did not make |
| [Before a merge commit](../../../.agent/skills/change-custody/commit-and-push/references/before-a-merge-commit.md) | Before `git merge` or `git pull`, and before you commit a merge |
| [When git gives no answer](../../../.agent/skills/change-custody/commit-and-push/references/when-git-gives-no-answer.md) | Git reports a lock; a commit or a push hangs or was cut off; or a commit landed on the wrong branch, or with content or parents that you did not stage |
| [When files move or go](../../../.agent/skills/change-custody/commit-and-push/references/when-files-move-or-go.md) | You are about to move or delete any file on disk; the change renames or stops tracking a file, or undoes many; or you clear a path that the default branch holds |
| [When you commit records or the Practice](../../../.agent/skills/change-custody/commit-and-push/references/when-you-commit-records-or-the-practice.md) | The commit holds a file under `.agent/memory/` or `.agent/state/`, or makes a part of the Practice more general |
| [Changing a check](../../../.agent/skills/change-custody/commit-and-push/references/changing-a-check.md) | You add, change or doubt a check, a hook or a guard, or write a list or a count that could be worked out |
| [On ChatGPT Work cloud](../../../.agent/skills/change-custody/commit-and-push/references/on-chatgpt-work-cloud.md) | The host is ChatGPT Work cloud |

**When you send another agent here, give it this page's path, never an inner page's alone.**

## Done When

- `git show --stat` lists the files of your piece and no other, and its hooks ran, or the ruling's checks did.
- No finished piece of yours is outside a commit.
- The remote branch is at your commit, unless your role or brief holds the push.

## Only in this repository

- **Which host this is:** `bash .agent/setup/is-chatgpt-work-cloud.sh` exits 0 on ChatGPT Work cloud, and
  `bash .agent/setup/is-claude-cloud.sh` on Claude cloud. An exit of 1 means only "not this one", and any other is a fault
  that stops you. On Claude cloud every hook runs; where one cannot, follow
  [its own policy](../../../.agent/claude-harness-integrations/cloud-environment.md#git-hook-policy-for-claude-cloud-sessions-husky0).
- **The message check:** `pnpm agent-tools:check-commit-message -F <file>`. The types are `build`, `chore`, `ci`, `docs`,
  `feat`, `fix`, `perf`, `refactor`, `revert`, `style` and `test`.
- **The push:** `pnpm agent-tools merge-bot push --branch <name>`, never a plain `git push`. Only where the
  clone's primary checkout has no `.github/merge-bot.json` (a worktree never has one of its own) does the person's own
  sign-in push. A bot that is set up there and fails is a stop. In a lane without built tools, run
  the primary checkout's `agent-tools/dist/src/bin/agent-tools.js` with `node`, from the lane.
- **Shared records,** under `.agent/memory/` and `.agent/state/`, anybody commits whole, by path, whoever wrote what is
  in them, and apart from code.
- **When a skill's source has changed,** run `pnpm skills:generate`, and commit the copies with it.
- **The standing rulings on hooks** are three: a push of Markdown alone, by phase 1 of `pr-lifecycle`; ChatGPT Work
  cloud; and a hook that cannot run on Claude cloud.
