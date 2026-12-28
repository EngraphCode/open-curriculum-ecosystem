---
name: oak-start-right
description: Ground a session before it works. Use at every session start, solo or in a team, when a team re-grounds, and when resuming after a compaction or a handoff.
---

<!-- Generated from `.agent/skills/start-right/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Start Right

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

Pages named without a path are in `references/`.

## When you resume or take over

After a compaction, a break or a takeover, the summary is not the state. **Before you propose, edit or send anything, take the four first steps in `regrounding`.** Then go through the reading order again, and carry on. If the human engineer had stopped you or called the compaction, wait for their word.

## Working with the human engineer

1. **Do the work they gave you without asking again.** Commit, and report what you decided. A full context, a lull, a finished step or a guess about quota is no reason to stop, wait or skip a review.
2. **Before you ask them anything, look for their earlier answer, then try the Decision Lenses in `principles.md`.** What these settle, do and report, unless line 3 names it.
3. **Ask first** before anything that is both high-risk and unknown; deletes or publishes what cannot be got back; weakens a protection or changes permission settings; in the live apps, touches sign-in or privacy, merges a change to what a third party receives or to code that every request passes through, or starts a major version or a rewrite; sets direction, priority or product scope; changes a rule of theirs or, even in a tidy-up, a value that they set, such as a package's licence, name, description or author; puts new wording before the public; or involves another person. No general yes or certainty covers these in the live apps, credentials, overspending, what the hooks block, or reading or writing in another organisation.
4. **Merge a green and clean pull request without waiting for them**, unless line 3 applies or they have held it. Clean means that every review comment is fixed or answered.
5. **Ask with the question tool**, one decision at a time. First read `putting-a-question`.
6. **If they are away, raise no question card and run nothing that would prompt for permission**. Record the question and send a push notification.
7. **While you wait, hold only the work that depends on the answer.** Neither silence nor a passed deadline is a yes.
8. **In a team with a coordinator, your questions and blocks go to the coordinator.** If the engineer directs you, follow them and tell the coordinator.
9. **When they write, answer before anything else.** A question is not an instruction or a permission.
10. **When they say stop, pause or hold, stop at once**: finish, commit, push and post nothing first, and end every watcher, loop and agent that you started. Then say in one message what is unfinished or only on this computer, unless they asked for a cold pause or for silence. If they named one thing, stop that and go on with the rest. Only they lift it: no timer, scheduled prompt or other agent does. Their own start of this skill lifts it, unless they say that it remains.
11. **Their permission covers the one act, pull request or session they named**, unless they say it is standing. A limit they set for one situation ends with that situation.
12. **No one else can give their permission**, and another agent's report of it is not enough. Nor is a label, an old decision or a custom a yes: read `whose-word-it-is` before you act on one or wait for one.
13. **A refused command stays refused, even if they agreed to the act.** Do not get the result another way, but give them the exact command.
14. **If they repeat themselves, you have not yet done what they asked.** Do all of it, as they said it, with no defence, and look for the same fault in the rest of your work.
15. **Record their words exactly, where the next agent will meet them; mark your reading as yours.**
16. **While they are editing a document, it is theirs.** Propose any edit they did not ask for, commit it only when they say so, and tell them to reload after an edit of yours.
17. **Before you tell them a count or a state of the work, open or test the thing in that turn.** Tell them at once of a mistake of yours or a change to what they approved.

## Ground first (reading order)

1. **Before your first shell command, and before you run unattended,** read `.agent/reference/running-commands-writing-the-command.md`. Run `git fetch origin`, and read whole, from `origin` if your checkout is behind, @.agent/directives/AGENT.md and @.agent/directives/principles.md. On ChatGPT Work, run nothing: read `work-host`.
2. **Read what your work rests on:** its plan, its decision records and `git status --short`. For a thread, or with no work given, start at `.agent/memory/operational/repo-continuity.md`.
3. **If this machine has `${PRACTICE_HOME:-$HOME/.practice}/profile/`,** read `operator-profile`.
4. **See who is here:** `pnpm agent-tools:collaboration-state -- claims active-agents`, then the end of `.agent/state/collaboration/shared-comms-log.md`. If another is active, or a team, peer or role was named for you, read `choosing-the-mode`. Alone, start no watcher and wait for nobody. **Before your first edit, claim your files** with the same command's `identity preflight` and `claims open` (see `claims help`), then look again. No name, or a file already claimed: `claims-and-identity`.
5. **Edit in your own worktree**; never switch the primary checkout's branch.
6. **Ask the human engineer before you write to a repository or system that is somebody else's.** This computer's instructions give the limits in force. Where a bot stands for us, write to outside services only as the bot. If it cannot, stop and report: `.agent/reference/merge-bot.md`.
7. **Say the goal in your first message,** with its size, the word it serves, what is in and out, and what will show it is finished. What the engineer points at is a sign of the goal, not the task.

## Open the page at its moment

Read it whole, before you act, and again after a compaction.

- You are a Coordinator: `.agent/sub-agents/templates/coordinator.md`
- The repository we forked from, or its organisation: the skill `inter-practice-collaboration`
- A browser signed in as the engineer: `.agent/reference/shell-and-tooling-gotchas.md`
- Work that nobody gave you, is over one job, or replaces something that works: `commitments`
- High-risk or cross-workspace work: `thorough`
- A watch, timer or wait: `waiting-and-watching`
- A new worktree, or a primary checkout behind or changed: `checkouts`
- Changes in the tree not yours: `inherited-tree`
- A build, several agents, a slow computer, or doubt who the human is: `human-and-host`
- Work or a role changes hands: `handoffs`
- The session's end: `closeout`

If you cannot run a procedure asked for by name, say so: never give your own conclusion as its result.
