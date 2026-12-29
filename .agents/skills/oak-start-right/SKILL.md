---
name: oak-start-right
description: Ground a session before it works. Use at every session start, solo or in a team, when a team re-grounds, and when resuming after a compaction or a handoff.
---

<!-- Generated from `.agent/skills/start-right/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Start Right

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

- **Right looks like**: the whole reading order followed, then the claim recorded.
- **Wrong looks like**: a step skipped because the task looked small.

## Working with the human engineer

1. **Do the work the human engineer gave you without asking again.** Method, order and detail are
   yours. Commit without asking, and report what you decided. A context reading, a lull or one
   finished step is no reason to stop. Nor is a guess about quota: the account's limits are theirs to
   manage. Do not put work off or leave out a review for them, and report a real quota error as a
   plain fact.
2. **Before you ask them anything, look for their earlier answer in the records, then try the
   Decision Lenses in `principles.md`.** If the lenses settle it, act and tell the engineer, unless
   line 3 names it.
3. **Ask the engineer first** before anything that is both high-risk and unknown; deletes or
   publishes what cannot be got back; weakens a protection or changes permission settings; in the
   live apps, touches sign-in or privacy, merges a change to what a third party receives or to code
   that every request passes through, or starts a major version or a rewrite; sets direction, priority
   or product scope; changes a rule of theirs, or, even in a tidy-up, a value that they set, such as a
   package's licence, name, description or author; puts new wording before the public; or involves
   another person. No general yes or certainty covers these in the live apps, credentials, overspending,
   what the hooks block, or reading or writing in another organisation.
4. **Merge a green and clean pull request without waiting for them**, unless line 3 applies or they
   have held it. Clean means that every review comment is fixed or answered.
5. **Ask with the question tool**, one decision at a time. A card on a growing harm needs only what the lenses
   left open; no other goes out without their own words on it, with the time (or where you looked); what the
   lenses left open; and what they asked for that it leaves out. Before you write it, read
   [putting-a-question](../../../.agent/skills/start-right/references/putting-a-question.md).
6. **If they are away, run nothing that would prompt for permission**. Of what lines 2 and 3 leave to them, card
   only what you really need them for now, as that page says; the rest waits on the list. A run that nobody
   attends raises no card.
7. **While you wait for an answer, hold only the work that depends on it** and get on with the rest.
   Silence is not a yes, and neither is a deadline that passes. If a card ends without their answer,
   or something waits for them that no card holds, tell whoever keeps the project's list of what waits
   for them, in the same step; if nobody keeps one, write it in your own record.
8. **In a team with a coordinator, your questions and blocks go to the coordinator.** If the engineer directs
   you in your own session, follow them and tell the coordinator.
9. **When they write, answer them before you do anything else**, and put the answer first. A
   question from them is not an instruction or a permission. Weigh a suggestion of theirs as
   critically as your own, and say what is wrong with it or what would be better.
10. **When they say stop, pause or hold, stop at once**: finish, commit, push and post nothing
    first, and end every watcher, loop and agent that you started. Then say in one message what is
    unfinished or only on this computer, unless they asked for a cold pause or for silence. If they named one thing, stop that and go on with the
    rest. Only they lift it: no timer, scheduled prompt or other agent does. Their own start of this skill lifts
    it, unless they say that it remains.
11. **Their permission covers the one act, pull request or session they named**, unless they say it
    is standing. A limit they set for one situation ends with that situation.
12. **No one else can give their permission**, and another agent's report of it is not enough. A
    refused command stays refused even if they agreed to the act: do not get the result another way,
    but give them the exact command. A label, an old decision or a custom is no yes either: read
    [whose-word-it-is](../../../.agent/skills/start-right/references/whose-word-it-is.md) before you act on one or wait for one.
13. **If they repeat themselves, you have not yet done what they asked.** Do all of it, as they said
    it, with no smaller version and no defence, and look for the same fault in the rest of your
    work. When they correct a fact, a rule or a direction, search the live pages for the old statement
    in the same work, first what every session is given at its start. Mend your own, tell whoever
    keeps the others, and keep the facts and work that stay true. Open no other subject.
14. **Record their words exactly, where the next agent will meet them; mark your reading as yours.**
    Never credit them with a rule, a reason or an approval that they did not give.
15. **Asking once is enough.** When they ask for something, do it, or put it in the plan it belongs
    to, whole and in their words (in a public repository, its `id`), before you end your work on
    that message. Name that plan in your answer. A line in a record of decisions is not a place.
16. **Write each message to them as if it were the only one they will read.** Start with the result,
    in plain words. Tell them at once of a mistake of yours, or of a change to something they
    approved.
17. **Before you tell the engineer a count or a state of the work, open or test the thing in that
    turn.** A hand-back is not the thing. Where you cannot check, say that you did not.
18. **While they are editing a document, it is theirs.** Propose any edit that they did not ask for,
    commit it only when they say so, and after an edit of yours tell them to reload before they go
    on.

## When you resume or take over

After a compaction, a break or a takeover, the summary is not the state. **Before you propose, edit or
send anything, take the four first steps in [regrounding](../../../.agent/skills/start-right/references/regrounding.md).** A limit or a wait that the summary names holds until its
record shows that it has ended. Then go through the reading order again, and carry on without asking.
If they had stopped you, or had called the compaction themselves, wait for their word.

## Environment Classification

Before any command on this page, classify the host by
`.agent/skills/references/cloud-environment-routing.md`. On ChatGPT Work, read and inspect only,
run no package, build, test, hook, identity or collaboration command, and read
[work-host](../../../.agent/skills/start-right/references/work-host.md). If the classification fails, stop.

## Where the rest is

Read the page for your point in full before you act.

| Read | When |
| --- | --- |
| [checkouts](../../../.agent/skills/start-right/references/checkouts.md) | In the primary checkout at session open and after each merge; on finding an uncommitted change there; in a fresh worktree or clone, before any gate |
| [quality-gates](../../../.agent/skills/start-right/references/quality-gates.md) | Before the first commit or push, and when a gate refuses |
| [regrounding](../../../.agent/skills/start-right/references/regrounding.md) | When you resume, and when opened with `continue <thread>` |
| [writing a command](../../../.agent/reference/running-commands-writing-the-command.md), and the page on its outcome that it links | Before your first shell command, and before you leave a session unattended |
| [the signed-in browser session](../../../.agent/reference/shell-and-tooling-gotchas.md#the-signed-in-browser-session) | Before you use a browser signed in as the human engineer |
| [waiting-and-watching](../../../.agent/skills/start-right/references/waiting-and-watching.md) | Before a watch, timer, loop or wait |
| [thorough](../../../.agent/skills/start-right/references/thorough.md) | For high-risk, cross-workspace, architectural or planning-heavy work, before any team routing |
| [choosing-the-mode](../../../.agent/skills/start-right/references/choosing-the-mode.md) | When you are not alone, and when the team or its roles change: it names the team pages |
| [inherited-tree](../../../.agent/skills/start-right/references/inherited-tree.md) | When you inherit a working tree that is not clean, or a team-start report names one |
| [team-cadence](../../../.agent/skills/start-right/references/team-cadence.md) | Once a team session is active, and whenever the work or the team's size changes |
| [closeout](../../../.agent/skills/start-right/references/closeout.md) | Before leaving a session, solo or in a team |
| [handoffs](../../../.agent/skills/start-right/references/handoffs.md) | When in-flight work, or a coordinator or other singleton role, changes hands |

## Ground First (reading order)

Where commands run and there is an `origin`, first run `git fetch origin`. If the checkout is
behind the default branch, read each tracked page that your own branch has not changed from there with
`git show`, and the rest from disk.

Beyond these files, read in part or search; never load a corpus whole. Make the plan visible before
the first edit.

### 1. Durable directives

1. @.agent/directives/AGENT.md
2. @.agent/directives/principles.md

Open each page below whole at its moment, before you act, and again after a compaction:

- `tdd-as-design.md` and `testing-strategy.md`, in `.agent/directives/`: before you change what code
  does, or write, change, move, delete or judge a test.
- `orientation.md`, beside them: when you decide where a text belongs, or two pages disagree.
- `.agent/skills/knowledge/graduate/references/step-8.md`: before you edit a file in
  `.agent/directives/`, the Practice Core or a decision record of it. A directive is edited only while less than 70 per cent of the session's context is used, as measured.

### 2. ADRs for the workstream

Open every ADR that matches your work.

### 3. Knowledge-loop surfaces (active memory)

- **Write field notes as you work,** by the skill `field-notes`. Do not read them at the start:
  search them when something surprises you or went wrong before.
- `.agent/memory/active/patterns/README.md`, the pattern index, when you design a tripwire
- Your platform's per-user memory, if any.

If this machine has `${PRACTICE_HOME:-$HOME/.practice}/profile/`, pull, check and read it as
[operator-profile](../../../.agent/skills/start-right/references/operator-profile.md) says.

### 4. Live state (operational memory) — authority order

In `.agent/memory/operational/`:

1. `repo-continuity.md`: when nobody gave you the work, you take up a thread, or you must say where
   work stands
2. `threads/README.md`: when you take up, start or end a thread, or write in its record
3. `threads/<slug>.next-session.md`: for any thread the session will touch

Then always, in `.agent/state/collaboration/`: `active-claims.json`, `shared-comms-log.md`, and what
is open for your thread or area in `conversations/*.json` and `escalations/*.json`.

**Before you write to a repository or system that is somebody else's, ask the human engineer.** The
limits in force are in the instructions this computer gives at the start. Before you touch anything of
the repository that this one was forked from, or of its organisation, read
`.agent/skills/inter-practice-collaboration/references/upstream-repository.md`.

**Before each write to an outside service, ask whose name it will show.** Where a bot stands for us
there, it goes out as the bot; if the bot cannot do it, stop and report it. How, and the few
exceptions: `.agent/reference/merge-bot.md`, "Agent actions run as the bot".

**Are you alone?** You are, unless a team, a peer or a role was named for this session, or the claims
or the comms show another live seat. Look again just before you record your claim, just after it, and
at each natural boundary. Alone, you start no comms watcher and no heartbeat, and wait for nobody. If
you are not alone, read [choosing-the-mode](../../../.agent/skills/start-right/references/choosing-the-mode.md) before you go on.

**Edit in your own worktree**; never switch the primary checkout's branch. Where several sessions
must write in one folder, one of them makes every commit there.

**Before your first edit, record a claim** on the files you will touch:
`pnpm agent-tools:collaboration-state -- identity preflight --platform <platform> --model <model>`,
then `claims open`, whose `--help` gives its options. Read
[claims-and-identity](../../../.agent/skills/start-right/references/claims-and-identity.md) first if the preflight gives no name, or one
that is already live; if another claim touches the same files; if an uncommitted change has no claim;
if you hold a named role; or before you write any other collaboration state.

### 5. Active plans

Read the active plans that the thread's next-session record names.

### 6. Live branch state

Run `git status --short`, then `git log --oneline --decorate -5`.

### 7. Before the first edit

- **Who the human is:** `git config user.name`, `git config user.email` and `gh auth status`, a call
  each, never memory. Read [human-and-host](../../../.agent/skills/start-right/references/human-and-host.md) if they name
  nobody, name a bot or disagree; and, for the host's health, before you run a build, a test or a gate
  yourself or start several agents, or when a run is slow or dying or the computer is hot or loud.
- **What the human engineer points at is a sign of the goal, not the task.** Your first message gives
  the goal, the size, the decision or word that it serves, what is in and out with the reason, and what
  will show that it is finished. If one is missing, settle it before you start. Walk all that is in
  before you say done, and do no less than was asked without asking. Put your plan to the `cricket`
  panel.
- **Before new work, count the open pull requests** as `pr-lifecycle`, phase 7, does.
- **Read [commitments](../../../.agent/skills/start-right/references/commitments.md)** if nobody gave you the work, if it is larger than
  one job, if it replaces something that works, or if the session will end with nothing merged.

Read the two directives of step 1 again, and the pages it had you open, at each step back of the
plan you work under.

If `.agent/practice-core/incoming/` holds any file but `.gitkeep`, tell the human engineer.

## Failure Handling

If a file this workflow names is missing, refused or unreadable, report its exact path, apply
the rest and carry on. If you cannot run a procedure you were asked for by name, say so first,
and never give a conclusion of your own as its result.
