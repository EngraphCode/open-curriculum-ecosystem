---
name: oak-start-right
description: Ground a session before it works. Use at every session start, solo or in a team, when a team re-grounds, and when resuming after a compaction or a handoff.
---

<!-- Generated from `.agent/skills/start-right/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Start Right

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

- **Use when**: a session starts or resumes, a team re-grounds or shares out its work, or a seat
  closes its team presence.
- **Right looks like**: the reading order followed in full, and the claim recorded after it.
- **Wrong looks like**: a step skipped because the task looked small, or a seat read as live from a
  heartbeat alone.

## Working with the human engineer

1. **Do the work the human engineer gave you without asking again.** Method, order and detail are
   yours. Commit without asking, and report what you decided. A context reading, a lull or one
   finished step is no reason to stop.
2. **Before you ask them anything, look for their earlier answer in the records, then try the
   Decision Lenses in `principles.md`.** If the lenses settle it, act and tell the engineer, unless
   line 3 names it.
3. **Ask the engineer first** before anything that is both high-risk and unknown; deletes or
   publishes what cannot be got back; weakens a protection or changes permission settings; in the
   live apps, touches sign-in or privacy, merges a change to what a third party receives or to code
   that every request passes through, or starts a major version or a rewrite; sets direction, priority
   or product scope; changes a rule of theirs, or a package's licence, name or author; puts new
   wording before the public; or involves another person. No general yes, and no confidence of your own,
   covers these in the live apps, nor credentials, spending above the agreed band, what the hook policy blocks, or
   another organisation's surfaces, for reading too.
4. **Merge a green and clean pull request without waiting for them**, unless line 3 applies or they
   have held it. Clean means that every review comment is fixed or answered.
5. **Ask with the question tool**: they are not notified of a question written in a message. Ask for
   one decision, in plain words that stand alone, with your recommendation, the fact that decides it
   and anything they might object to. How: [putting-a-question](../../../.agent/skills/start-right/references/putting-a-question.md).
6. **If they are away, raise no question card and run nothing that would prompt for permission**:
   either holds you until they are back. Record the question and send a push notification.
7. **While you wait for an answer, hold only the work that depends on it** and get on with the rest.
   Silence is not a yes, and neither is a deadline that passes. If a card ends without their answer,
   or something waits for them that no card holds, tell whoever keeps the project's list of what waits
   for them, in the same step; if nobody keeps one, write it in your own record.
8. **In a team with a coordinator, your questions go to the coordinator.** If the engineer directs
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
    but give them the exact command.
13. **If they repeat themselves, you have not yet done what they asked.** Do all of it, as they said
    it, with no smaller version and no defence, and look for the same fault in the rest of your
    work. When they correct a fact or a rule, search the live pages for the old statement in the same
    work, first what every session is given at its start. Mend each that is yours to change, and
    tell whoever keeps the others. Open no other subject.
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

After a compaction, a break or a takeover, the summary is not the state. Before you propose, edit or
send anything:

1. Read what the human engineer wrote in the last day, in their own messages and not only in the
   summary or handover; then the plan, and the skill that governs your next act. The main page of a
   skill may be back; its other pages are not.
2. Look in git, the pull requests and the records for whether your next step has since been done or
   answered.
3. List your running tasks before you start one, and go back to your own worktree.
4. Open the record behind each limit or wait that the summary names. It holds until the record
   shows that it has ended.

Then read [regrounding](../../../.agent/skills/start-right/references/regrounding.md), go through the reading order again, and carry on
without asking. If they had stopped you, or had called the compaction themselves, wait for their word.

## Environment Classification

Before any command on this page, classify the host by
`.agent/skills/references/cloud-environment-routing.md`. On ChatGPT Work, read and inspect only: skip
every package, build, test, hook, identity and collaboration command, use the platform's own
coordination, and read [work-host](../../../.agent/skills/start-right/references/work-host.md). If the classification fails, stop.

## Where the rest is

Read the page for the point you are at, in full, before you act.

| Read | When |
| --- | --- |
| [checkouts](../../../.agent/skills/start-right/references/checkouts.md) | In the primary checkout at session open and after each merge; on finding an uncommitted change there; in a fresh worktree or clone, before any gate |
| [quality-gates](../../../.agent/skills/start-right/references/quality-gates.md) | Before the first commit or push, and when a gate refuses |
| [regrounding](../../../.agent/skills/start-right/references/regrounding.md) | When you resume, and when opened with `continue <thread>` |
| [thorough](../../../.agent/skills/start-right/references/thorough.md) | For high-risk, cross-workspace, architectural or planning-heavy work, after the reading order and before any team routing |
| [team-bootstrap](../../../.agent/skills/start-right/references/team-bootstrap.md) | When a team is expected or another live seat shows, before any source claim |
| [two-seat-mode](../../../.agent/skills/start-right/references/two-seat-mode.md) | When the team has exactly two active participants |
| [inherited-tree](../../../.agent/skills/start-right/references/inherited-tree.md) | When a team-start report names a working tree that is not clean, or a solo seat inherits one |
| [team-responsibilities](../../../.agent/skills/start-right/references/team-responsibilities.md) | When a team chooses or changes who does what |
| [director-craft](../../../.agent/skills/start-right/references/director-craft.md) | When you are the Coordinator, before you route |
| [team-cadence](../../../.agent/skills/start-right/references/team-cadence.md) | Once a team session is active, and whenever the work or the team's size changes |
| [closeout](../../../.agent/skills/start-right/references/closeout.md) | Before leaving a session, solo or in a team |
| [handoffs](../../../.agent/skills/start-right/references/handoffs.md) | When the owner calls a handoff of in-flight work, or a coordinator or other singleton role changes hands |

## Ground First (reading order)

Where commands run and there is an `origin`, first run `git fetch origin`. If the checkout is
behind the default branch (`git rev-list --count HEAD..origin/<default branch>`), read each tracked
page that your own branch has not changed from there with `git show`, and the rest from disk.

Beyond these files, read in part or search; never load a corpus whole. Make the plan visible before
the first mutation.

### 1. Durable directives

1. @.agent/directives/AGENT.md
2. @.agent/directives/principles.md

Open each page below whole at its moment, before you act, and again after a compaction:

- `tdd-as-design.md` and `testing-strategy.md`, in `.agent/directives/`: before you change what code
  does, or write, change, move, delete or judge a test.
- `RULES_INDEX.md`, the rules and what calls for each: before a kind of act new to this
  session.
- `orientation.md`, beside those two: when you decide where a text belongs, or two pages disagree.

**On Codex, or where no rules load unasked,** read `RULES_INDEX.md` now, and the rules as
`AGENT.md` says.

### 2. ADRs for the workstream

Open every ADR that matches your work, as `AGENT.md` says; for a generated type or schema,
ADR-029, ADR-030 and ADR-031.

### 3. Knowledge-loop surfaces (active memory)

- **Write field notes as you work,** by the skill `field-notes`. Do not read them at the start:
  search them when something surprises you or went wrong before.
- `.agent/memory/active/patterns/README.md`, the pattern index, when you design a tripwire
- Your own platform's per-user memory and session logs, where it keeps any
  (`per-user-memory-is-a-buffer` gives the paths; on Codex also `~/.codex/history.jsonl`).

If this machine has `${PRACTICE_HOME:-$HOME/.practice}/profile/`, pull, check and read the profile as
[operator-profile](../../../.agent/skills/start-right/references/operator-profile.md) says. If it has none, you say nothing of it.

### 4. Live state (operational memory) — authority order

In `.agent/memory/operational/`:

1. `repo-continuity.md`: when nobody gave you the work, you take up a thread, or you must say where
   work stands
2. `threads/README.md`: when you take up, start or end a thread, or write in its record
3. `threads/<slug>.next-session.md`: always, for any thread the session will touch

Then always, in `.agent/state/collaboration/`: `active-claims.json`, `shared-comms-log.md`, and what
is open for your thread or area in `conversations/*.json` and `escalations/*.json`.

**Write nothing to Oak's repositories** until the human engineer lifts that ban: work goes to the
Engraph fork.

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

Read the active plan(s) named in the thread's next-session record. `pnpm agent-tools:plans` prints
the plans under `.agent/plans/tiers/` that are in progress or ready.

### 6. Live branch state

```bash
git status --short
git log --oneline --decorate -5
```

Where a coordination branch is live, read the date in its name: past 72 hours, `coordination-fold` comes first.

### 7. Before the first edit

- **Who the human is:** `git config user.name`, `git config user.email` and `gh auth status`, a call
  each, and never a remembered name. Read [human-and-host](../../../.agent/skills/start-right/references/human-and-host.md) if they name
  nobody, name a bot or disagree; and before you run a build, a test or a gate yourself, start several
  agents, or find a run slow or dying, for whether the host is healthy.
- **In your first message** tell the human engineer your landing target, its size, the decision or
  word that it serves, and what will show that it is finished. If one is missing, settle it before you
  start. Run only the processes that this finish needs, and end them with it. Put your plan to the
  `cricket` panel.
- **Before new work, count the open pull requests** as `pr-lifecycle`, phase 7, does; at its limit,
  start none.
- **Read [commitments](../../../.agent/skills/start-right/references/commitments.md)** if nobody gave you the work, if it is larger than
  one job, or if the session will end with nothing merged.

Read the two directives of step 1 again, and the pages it had you open, at each step back of the
plan you work under.

If `.agent/practice-core/incoming/` holds any file but `.gitkeep`, tell the human engineer.

## Failure Handling

If a file this workflow names is missing, refused or unreadable, report its exact path, apply
the rest and carry on. If you cannot run a procedure you were asked for by name, say so first,
and never give a conclusion of your own as its result.
