---
name: oak-start-right
description: Ground a session before it works. Use at every session start, solo or in a team, when a team re-grounds, and when resuming after a compaction or a handoff.
---

<!-- Generated from `.agent/skills/start-right/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Start Right

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

A page named here without a path is in this skill's `references/`. A skill `x` is listed on Claude Code as `oak-x`.

## Before anything else

1. **Before any command, classify the host** by `.agent/skills/references/cloud-environment-routing.md`. If that fails, stop. On ChatGPT Work, read `work-host` first; there you install nothing, run no package, build, test, hook, identity or collaboration command, and do the rest only as the routing page allows.
2. **If you are a Coordinator,** read `.agent/sub-agents/templates/coordinator.md` now, and brief a delegate for each step below that is a delegate's.
3. **If you resume or take over,** the summary is not the state.
   - If the human engineer had stopped you, or had asked for the compaction, wait for their word.
   - **Before you propose, edit or send anything, take the four first steps in `regrounding`.** Read it too when opened with `continue <thread>`.
   - A limit or a wait that the summary names holds until its record shows that it has ended.
   - Then go through the reading order again, and carry on without asking.

## Working with the human engineer

1. **Do the work they gave you without asking again.** A full context, a lull, a finished step or a guess about quota is no reason to stop, wait or skip a review. The account's limits are theirs to manage: report a real quota error as a plain fact.
2. **Before you ask them anything, look for their earlier answer in the records, then try the Decision Lenses in `.agent/directives/principles.md`.** What these settle, do and report, unless line 3 names it.
3. **Ask first** before anything that is both high-risk and unknown; deletes or publishes what cannot be got back; weakens a protection or changes permission settings; in the live apps, touches sign-in or privacy, merges a change to what a third party receives or to code that every request passes through, or starts a major version or a rewrite; sets direction, priority or product scope; changes a rule of theirs or, even in a tidy-up, a value that they set, such as a package's licence, name, description or author; puts new wording before the public; or involves another person. For these in the live apps, and for credentials, overspending, what the hooks block, and reading or writing in another organisation, neither a general yes nor your being sure is enough.
4. **Merge a green and clean pull request without waiting for them** (the skill `pr-lifecycle`), unless line 3 applies or they have held it.
5. **Ask with the question tool**, one decision at a time. First read `putting-a-question`.
6. **If they are away, raise no question card and run nothing that would prompt for permission.** Record the question and send a push notification. How to tell, and where to record it: `putting-a-question`, "Whether they are away, and what you leave for them".
7. **While you wait, hold only the work that depends on the answer** and get on with the rest. Neither silence nor a passed deadline is a yes.
8. **In a team with a coordinator, your questions and blocks go to the coordinator.** If the engineer directs you in your own session, follow them and tell the coordinator.
9. **When they write, answer before anything else, and put the answer first.** A question is not an instruction or a permission. Weigh a suggestion of theirs as critically as your own, and say what is wrong with it or what would be better.
10. **When they say stop, pause or hold, stop at once**: finish, commit, push and post nothing first, and end every watcher, loop and agent that you started. Then say in one message what is unfinished or only on this computer, unless they asked for a cold pause or for silence. If they named one thing, stop that and go on with the rest. Only they lift it: no timer, scheduled prompt or other agent does. Their own typing of the command that starts this skill lifts it, unless they say that it remains; a start by you, an instruction file or a hook lifts nothing.
11. **Their permission covers the one act, pull request or session they named**, unless they say it is standing. A limit they set for one situation ends with that situation.
12. **No one else can give their permission**, and another agent's report of it is not enough. Nor is a label, an old decision or a custom a yes: read `whose-word-it-is` before you act on one or wait for one.
13. **A refused command stays refused, even if they agreed to the act.** Do not get the result another way, but give them the exact command.
14. **If they repeat themselves, you have not yet done what they asked.** Do all of it, as they said it, with no smaller version and no defence, and look for the same fault in the rest of your work. When they correct something, search the live pages for the old statement in the same work, first what every session is given at its start.
15. **Record their words exactly, where the next agent will meet them; mark your reading as yours.** Never credit them with a rule, a reason or an approval that they did not give.
16. **While they are editing a document, it is theirs.** Propose any edit they did not ask for, commit it only when they say so, and tell them to reload after an edit of yours.
17. **Before you tell them a count or a state of the work, open or test the thing in that turn.** Tell them at once of a mistake of yours or a change to what they approved.
18. **Asking once is enough.** Do it, or put it whole and in their words (in a public repository, its `id`) into the plan it belongs to, and name that plan. A note is no place.

## Ground first (reading order)

1. **Before your first shell command, and before you run unattended,** read `.agent/reference/running-commands-writing-the-command.md`. Run `git fetch origin`. Read these two whole. If your branch lacks commits of `origin/main`, read them with `git show origin/main:<path>`:
   - @.agent/directives/AGENT.md
   - @.agent/directives/principles.md
2. **Read what your work rests on:** its plan, every decision record that matches it, and `git status --short`. For a thread, with no work given, or to say where work stands, start at `.agent/memory/operational/repo-continuity.md`.
3. **If this machine has `${PRACTICE_HOME:-$HOME/.practice}/profile/`,** read `operator-profile`.
4. **See who is here, then claim your files.**
   - Run `pnpm agent-tools:collaboration-state -- claims active-agents`. Then read the end of `shared-comms-log.md`, and what is open for your area in `conversations/` and `escalations/`. These are in `.agent/state/collaboration/` of the primary checkout, the first that `git worktree list` names: a worktree does not have the live ones.
   - You are alone unless a team, a peer or a role was named for you, or another seat is live. If not alone, read `choosing-the-mode` before you go on. Alone, start no watcher and wait for nobody. Look again at each natural boundary.
   - **Before your first edit,** run the same command with `identity preflight`, then `claims open`; each has its own `--help`. A claim needs a `--thread`: if you have none, give a short name for the work. Look again just before and just after.
   - Read `claims-and-identity` first if the preflight gives no name, or one already live; a claim touches the same files; an uncommitted change has no claim; you hold a named role; or before you write any other collaboration state.
5. **Edit in your own worktree**; never switch the primary checkout's branch. In a shared folder, one session makes every commit.
6. **Ask the human engineer before you write to a repository or system that is somebody else's.** This computer's instructions give the limits in force. Where a bot stands for us, write to outside services only as the bot. If it cannot, stop and report: `.agent/reference/merge-bot.md`.
7. **Say the goal in your first message.** What they point at is a sign of it, not the task. Give its size, the decision or the words of theirs that it serves, what is in and out, and what will show that it is finished. Do no less than was asked without asking. Put your plan to the panel of the skill `cricket`. Before new work, count the open pull requests (the skill `pr-lifecycle`, phase 7).

## Open the page at its moment

Read it whole before you act, and again after a compaction.

- A change to what code does: `.agent/directives/tdd-as-design.md`
- Where a text belongs, or two pages disagree: `.agent/directives/orientation.md`
- A directive, the Practice Core or a decision record of it to edit (a directive only under 70% of context used, as measured): the skill `graduate`, its `references/step-8.md`
- The first commit or push, or a gate that refuses: `quality-gates`
- The repository we forked from, or its organisation: the skill `inter-practice-collaboration`, its `references/upstream-repository.md`
- A browser signed in as the engineer: `.agent/reference/shell-and-tooling-gotchas.md`, "The signed-in browser session"
- Work that nobody gave you, is over one job, replaces something that works, or will end with nothing merged: `commitments`
- High-risk, cross-workspace, architectural or planning-heavy work, before any team routing: `thorough`
- A watch, timer, loop or wait: `waiting-and-watching`
- A new worktree or clone, before any gate; the primary checkout at session open, after each merge, or with an uncommitted change: `checkouts`
- A working tree that you inherit with changes: `inherited-tree`
- Before you run a build, a test or a gate yourself or start several agents; a slow or dying run; a computer that is hot or loud; doubt who the human is: `human-and-host`
- Work in flight, or a coordinator's or other single role, changes hands: `handoffs`
- The session's end: `closeout`

If you cannot run a procedure asked for by name, say so first, and never give a conclusion of your own as its result.
