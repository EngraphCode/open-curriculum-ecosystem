---
name: oak-commit
description: Create a conventional commit that meets this repository's commit checks, staged by explicit path. Use for every commit, in any checkout. Not for pushing or opening a pull request (pr-lifecycle).
---

<!-- Generated from `.agent/skills/change-custody/commit/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Commit

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

- **Use when**: a commit is about to be made, in any checkout. Always active.
- **Not for**: pushing or opening a pull request (`pr-lifecycle`), or curing what a gate refused (`gates`).
- **Right looks like**: one whole piece in one commit, its files named, the hooks passed, the result read back from git.
- **Wrong looks like**: somebody else's edits under your message, finished work in no commit, or a refusal worked round.

**Classify the host first**, as [Only in this repository](#only-in-this-repository) says. On ChatGPT Work cloud, read
[chatgpt-work](../../../.agent/skills/change-custody/commit/references/chatgpt-work.md) before anything below: it says which parts it replaces. The Invariants bind
there too.

**A session's first commit of records in this repository:** if its work is on a thread, open
`.agent/skills/start-right/references/claims-and-identity.md` now, again if you have read it before, and put your own
row, and no other, in the record of that thread, `.agent/memory/operational/threads/<slug>.next-session.md`. A thread
that you take up later gets your row with your next commit of records. If another agent started you, write no row unless
your brief asks for one; say in your hand-back whether your starter's row stands in the records that you commit.

## Goal

Each finished piece is in a commit of its own on your own branch, and the commit holds that piece and nothing else.

## Workflow

For a merge, read [merge](../../../.agent/skills/change-custody/commit/references/merge.md) before you run `git merge`.

1. **Choose the moment.**
   - Commit each piece when it is whole and the tests of that piece pass, before you begin the next.
   - Push the first commit at once, with a draft pull request, unless your role or brief holds the push. Gather the later
     pushes, not the commits, to a boundary of the work: a close, a handoff, a review round answered, or readiness to merge.
   - While you go on with the work, never commit an unfinished piece because a review round has ended or the host complains
     of uncommitted files.
   - At a close, a handover or a freeze, commit an unfinished piece too, but not a half-resolved merge, and say in the
     message what is missing. Push it, unless the code does not work or your role or brief holds the push: then the
     handover names the commit. When the human engineer says stop, pause, hold or freeze, `start-right`, line 10, comes
     first: commit and push nothing.
   - Where GitHub runs the full check in place of your push hook, push again only after that check has passed or
     failed on your last head; a cancelled one gives no result. Never report a result for a head that has been replaced.
2. **Commit in the worktree that holds your branch.** The primary checkout stays on the default branch.
   - If your change is in the primary checkout, make your own part of it again on a branch in a worktree. Leave the
     original as it is until the change has merged.
   - If you have no worktree, cut one with `set-up-worktree-lane`, and finish that skill before the first commit: its
     install makes the hooks.
   - In the coordination worktree one seat at a time runs git. If you are not that seat, or you work in a clone of your
     own, read [worktree](../../../.agent/skills/change-custody/commit/references/worktree.md).
3. **Read what the commit will hold**, each read in its own call: the branch and `git log -1`,
   `git --no-optional-locks status --short`, `git diff HEAD -- <paths>`, `git diff --cached --name-only`, and each new
   file itself.
   - A change that you did not make is somebody else's.
   - If the branch or the tree is not as you left it, decide again what the commit holds.
   - After a scripted change, read the whole list of files that it touched.
   - If the change edits a canonical skill file, render its copies first ([change-kinds](../../../.agent/skills/change-custody/commit/references/change-kinds.md)).
4. **Write the message file**, in a command of its own and before the `git add`. It is your own file in your own scratch
   folder: never `.git/COMMIT_EDITMSG`, and never in a folder that other sessions use. Where the hooks do not
   run under a standing ruling, [worktree](../../../.agent/skills/change-custody/commit/references/worktree.md) says where it goes. The `commit-msg` hook enforces these
   limits:
   - The header is `type(scope): subject`, at most 100 characters. The type is one of `build`, `chore`, `ci`, `docs`,
     `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`. The subject starts in lower case and has no full stop
     at its end.
   - A blank line stands before the body and before the footer. No line is longer than 100 characters.
   - No body line has the shape `PR #170` or starts with one word and a colon: each is read as a footer. Write
     `pull request 170`, or put the line in the footer, after a blank line.
   - Nothing marks a breaking change: not `BREAKING CHANGE`, and not `!` before the header's colon
     ([change-kinds](../../../.agent/skills/change-custody/commit/references/change-kinds.md), step 5).

   The body says why the change exists. The message says what the change does, all of it: "verbatim" is written only when
   every restored line is unchanged. The last line is `Co-Authored-By: <name> <email>`; a generalisation move adds its
   trailer beside it (change-kinds).

   **Run [the message check](#only-in-this-repository) on the file, and start the commit only when the check has
   passed.** That the file exists proves nothing: it can be missing after a refused command in an `&&` chain, or hold a
   message that the hook refuses.
5. **Stage and commit by path:** `git add -- <each file>`, then `git commit -F <message-file> -- <each file>`.
   - Never `-A`, `--all`, `.`, `-u`, `:/`, a folder or `commit -a`. Never stage `.env`, credentials or bulk downloads.
   - By path, a commit takes each file whole from disk, whatever you staged. With no path it takes everything staged,
     whoever staged it: that is only for a merge or an untracking.
   - If a file also holds somebody else's edits, neither is safe. Wait until they have committed, or make your change in
     a worktree of your own. Shared records, and the one other way, are under
     [Only in this repository](#only-in-this-repository).
   - After `git mv`, add the new path alone, then name both paths in the commit. With the new path alone, the commit keeps
     the old file too. An add that names the old path fails: commit only once the add has succeeded.
   - After `git rm`, leave the path out of the add, and name it in the commit.
   - After `git rm --cached`, commit with no path, and first read [worktree](../../../.agent/skills/change-custody/commit/references/worktree.md): the index must hold
     nothing but your change.
   - If `git var GIT_AUTHOR_IDENT` does not name the person, every commit takes `--author`. Otherwise none does.
6. **Let the hook be the gate.** Never run the quality gates, or the hook's own file, before or beside the commit.
   Formatting and linting the files you wrote, by name, as you write them, is not that; nor is the message check.
   - Make one commit in each invocation, and read its result before the next `git add`. If the first of two is refused,
     its files stay staged and a second commit with no path takes them.
   - Run a long commit as the host's own background task, never cut loose in the shell (`& disown`): no notice of its end
     would ever arrive. If it runs long, its output is cut off or it gives no notice, or a script opens a push window,
     read [launch-forms](../../../.agent/skills/change-custody/commit/references/launch-forms.md).
7. **Read the commit back** with `git log -1` and `git show --stat` before you report its id.

## Invariants

- **Nothing that can lose work.** Never stash, reset, restore, clean, rebase, amend, force a push or check out a path,
  whatever the purpose, however safe it looks, and whether or not the commit was pushed.
  - To compare, use `git show <commit>:<path>` or a second worktree. To undo your own edit, edit it out: only lines that
    you know you wrote. To mend a commit, make a new one
    ([why](../../../.agent/skills/change-custody/commit/references/footer-trap-amend.md)); to undo it, use `git revert` on your own branch.
  - If one of these is refused, or the committing tool itself breaks, report it and go on with what does not need it. Do
    not reach the same effect another way, by hand included, unless the refusal itself names that way for your case. A
    route that loses nothing, such as a merge in place of a rebase, is no way round.
  - Only the owner's express word for that one act changes this. That they want the result is not that word. No word opens
    an amend, or a forced push to the default branch.
- **Never commit on the default branch.** It advances only by pull request, and the hook refuses the commit.
- **Never skip a hook** outside the owner's standing rulings, and never propose it: only the owner may start that. Where a
  ruling lets the hooks not run, every substitute check that it names blocks each commit
  ([checks-and-hooks](../../../.agent/skills/change-custody/commit/references/checks-and-hooks.md)).

## Done When

- `git show --stat` lists the files of your piece and no other, and the hooks ran, or the ruling's checks did.
- No finished piece of yours is left uncommitted, and the branch has its draft pull request, unless your role or brief
  holds the push.

## Failure Handling

- **A commit was interrupted or refused:** read `git log -1` before the next act. The commit may have landed.
- **A check or a hook refuses, warns or looks void:** before you propose anything, read
  [checks-and-hooks](../../../.agent/skills/change-custody/commit/references/checks-and-hooks.md). Mend the cause that the refusal names and commit again, or report it
  and stop. If it is `footer-leading-blank`, read [footer-trap-amend](../../../.agent/skills/change-custody/commit/references/footer-trap-amend.md).
- **Git reports an index lock:** before any other act, read [index-lock](../../../.agent/skills/change-custody/commit/references/index-lock.md). Never delete, poll or
  wait on the lock file. Read the same page when a commit lands with content or parents that you did not stage.
- **Commits already stand on the local default branch:** fetch, and keep them with `git branch <name> main`. Do not push
  or delete them. Read what the branch holds, and land what is wanted by a pull request, merged with a merge commit; then
  local `main` fast-forwards. To discard any that are not proven on the default branch needs the owner's authorisation.

## Only in this repository

- **Classify the host** by [cloud-environment-routing](../../../.agent/skills/references/cloud-environment-routing.md). A Claude cloud
  session whose hooks cannot run follows
  [its own policy](../../../.agent/claude-harness-integrations/cloud-environment.md#git-hook-policy-for-claude-cloud-sessions-husky0).
- **The message check:** `pnpm agent-tools:check-commit-message -F <file>`.
- **The advisory orchestrator,** `pnpm agent-tools:check-commit-skill-advisories`, is no gate, and its refusal is no reason
  to propose skipping a hook. [checks-and-hooks](../../../.agent/skills/change-custody/commit/references/checks-and-hooks.md) says what to do with its findings.
- **The hook's own file,** never run by hand: `.husky/pre-commit`. **Bulk downloads** are in `bulk-downloads/`.
- **Shared records,** under `.agent/memory/` and `.agent/state/`, are committed whole, by path, whoever wrote what is in them.
- **The one other way** with a file that holds somebody else's edits is in
  [`stage-by-explicit-pathspec`](../../../.agent/rules/stage-by-explicit-pathspec.md).
- **The owner's one standing grant** to clear paths, for those proven on the default branch, is in
  [`never-use-git-to-remove-work`](../../../.agent/rules/never-use-git-to-remove-work.md). Their rulings on hooks are in
  [`no-verify-requires-fresh-authorisation`](../../../.agent/rules/no-verify-requires-fresh-authorisation.md), the guard on
  `main` in [`never-commit-to-main`](../../../.agent/rules/never-commit-to-main.md), and the discarding of commits in
  [`worktree-hygiene`](../../../.agent/rules/worktree-hygiene.md).
- **The rulings and harms** behind this page are in [change-kinds](../../../.agent/skills/change-custody/commit/references/change-kinds.md).
