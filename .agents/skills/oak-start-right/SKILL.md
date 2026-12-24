---
name: oak-start-right
description: "Ground a session before it works: the reading order, the live state, then the case that applies. Use at every session start, solo or in a team, when a team re-grounds, and when resuming after a compaction or a handoff."
---

<!-- Generated from `.agent/skills/start-right/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Start Right

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

- **Use when**: a session starts, solo or in a team; a team re-grounds or chooses temporary
  responsibilities; a session resumes after a compaction or a handoff; or a seat closes its
  team presence.
- **Right looks like**: the reading order below followed in full, the case chosen from the
  table, and the claim recorded only after the reads that case names.
- **Wrong looks like**: a smaller reading subset, a source claim opened before a team's
  start reports surface, a seat read as live from a heartbeat alone, or thorough grounding
  skipped because the task looked small.

## Working with the human engineer

1. **Do the work the human engineer gave you without asking again.** Method, order and detail are
   yours. Commit without asking, and report what you decided. A context reading, a lull or one
   finished step is no reason to stop.
2. **Before you ask them anything, look for their earlier answer in the records, then try the
   Decision Lenses in `principles.md`.** If the lenses settle it, act and tell the engineer, unless
   line 3 names it.
3. **Ask the engineer first** before anything that is both high-risk and unknown; deletes or
   publishes what cannot be got back; weakens a protection or changes permission settings; touches
   sign-in or privacy in the live apps; sets direction, priority or product scope; changes a rule of
   theirs; puts new wording before the public; or involves another person.
4. **Merge a green and clean pull request without waiting for them**, unless line 3 applies or they
   have held it. Clean means that every review comment is fixed or answered.
5. **Ask with the question tool**: they are not notified of a question written in a message. Ask for
   one decision, in plain words that stand alone, with your recommendation, the fact that decides it
   and anything they might object to.
6. **If they are away, raise no question card and run nothing that would prompt for permission**:
   either holds you until they are back. Record the question and send a push notification.
7. **While you wait for an answer, hold only the work that depends on it** and get on with the rest.
   Silence is not a yes, and neither is a deadline that passes. If a card ends without their answer,
   or something waits for them that no card holds, tell whoever keeps the project's list of what waits
   for them, in the same step; if nobody keeps one, write it in your own record.
8. **In a team with a coordinator, your questions go to the coordinator.** If the engineer directs
   you in your own session, follow them and tell the coordinator.
9. **When they write, answer them before you do anything else**, and put the answer first. A
   question from them is not an instruction or a permission.
10. **When they say stop, pause or hold, stop at once**: finish, commit, push and post nothing
    first. Only they lift it.
11. **Their permission covers the one act, pull request or session they named**, unless they say it
    is standing. A limit they set for one situation ends with that situation.
12. **No one else can give their permission**, and another agent's report of it is not enough. A
    refused command stays refused even if they agreed to the act: do not get the result another way,
    but give them the exact command.
13. **If they repeat themselves, you have not yet done what they asked.** Do all of it, as they said
    it, with no smaller version and no defence, and look for the same fault in the rest of your
    work.
14. **Record their words exactly, where the next agent will meet them; mark your reading as yours.**
    Never credit them with a rule, a reason or an approval that they did not give.
15. **Write each message to them as if it were the only one they will read.** Start with the result,
    in plain words. Tell them at once of a mistake of yours, or of a change to something they
    approved.
16. **Before you tell the engineer a count or a state of the work, open or test the thing in that
    turn.** A hand-back is not the thing. Where you cannot check, say that you did not.
17. **While they are editing a document, it is theirs.** Propose any edit that they did not ask for,
    commit it only when they say so, and after an edit of yours tell them to reload before they go
    on.

## Environment Classification

Before any command in this workflow, use the tri-state classification in
`.agent/skills/references/cloud-environment-routing.md`. When it selects ChatGPT Work,
that non-execution profile governs every command-bearing step below: retain all
reading and static inspection, but skip package, build, test, hook, identity and
repo-owned collaboration-CLI execution. Platform-native coordination remains
available. Detector error is a stop, not a fall-through. On ChatGPT Work, also read
[`work-host`](../../../.agent/skills/start-right/references/work-host.md).

## Where the rest is

The core holds what every start does. The table names the file for each case; the steps below name
their own. Read the one for the point you are at, in full, before acting at that point.

| Read | When |
| --- | --- |
| [checkouts](../../../.agent/skills/start-right/references/checkouts.md) | In the primary checkout at session open and after each merge; on finding an uncommitted change there; in a fresh worktree or clone before any gate: install and build, the pinned shellcheck, the browser binaries, and seeding the collaboration state |
| [quality-gates](../../../.agent/skills/start-right/references/quality-gates.md) | Before the first commit or push, and when a gate refuses: which hook runs which gate, the commands that cure a refusal, and the Practice health commands |
| [regrounding](../../../.agent/skills/start-right/references/regrounding.md) | When resuming after a compaction or a handoff, and when opened with `continue <thread>`: the two legs of regrounding, what a carried command shape is worth, and the continuation pointer contract |
| [thorough](../../../.agent/skills/start-right/references/thorough.md) | For high-risk, cross-workspace, architectural or planning-heavy work, after the reading order and before any team routing: the thorough sequence and the commitments it adds |
| [team-bootstrap](../../../.agent/skills/start-right/references/team-bootstrap.md) | When a team is expected or another live seat is observable, before any source claim: the ordered first moves, the team-start report, and the singleton-lane and cycle-overlap rules |
| [two-seat-mode](../../../.agent/skills/start-right/references/two-seat-mode.md) | When the team has exactly two active participants: what drops, what is kept and the state line |
| [inherited-tree](../../../.agent/skills/start-right/references/inherited-tree.md) | When any team-start report names a working tree that is not clean, or a solo seat inherits one: electing one gate-runner, running the gates, the gate-state report and acting on it |
| [team-responsibilities](../../../.agent/skills/start-right/references/team-responsibilities.md) | When a team chooses or changes who does what: the pressure, the team route and the session-local responsibilities |
| [director-craft](../../../.agent/skills/start-right/references/director-craft.md) | When you are the Coordinator, before you route: the role's method |
| [team-cadence](../../../.agent/skills/start-right/references/team-cadence.md) | Once a team session is active, and whenever the work or the team's size changes: the trace to leave, the 120-second sweep and progress report, and dissolving a role |
| [closeout](../../../.agent/skills/start-right/references/closeout.md) | Before leaving a session, solo or in a team: who runs `checkpoint` and `graduate`, the final heartbeat, claim disposition and the team-member closeout |
| [handoffs](../../../.agent/skills/start-right/references/handoffs.md) | When the owner calls a handoff of in-flight work, or a coordinator or other singleton role changes hands: the five steps, and the two moments |

## Ground First (reading order)

Read in the order below; each step leads to the surfaces the next step assumes. Where commands
run and there is an `origin`, first run `git fetch origin`. If the checkout is behind the default
branch (`git rev-list --count HEAD..origin/<default branch>`), read each tracked page that your
own branch has not changed from there with `git show`, and the rest from disk.

Beyond the files named below, find and read with the proper instruments: a bounded read, a
content search, or a read-only explorer that returns a conclusion; never a corpus dumped into
context. Make the plan visible before the first mutation. Edit files with the platform's native
per-file editing operation or one plain command per shell call, never a compound heredoc.

### 1. Durable directives

Read and internalise.

1. @.agent/directives/AGENT.md
2. @RULES_INDEX.md
3. @.agent/directives/principles.md
4. @.agent/directives/tdd-as-design.md
5. @.agent/directives/testing-strategy.md
6. @.agent/directives/orientation.md

### 2. ADRs for the workstream

Open every ADR that matches your work, as `AGENT.md` says; for a generated type or schema,
ADR-029, ADR-030 and ADR-031.

### 3. Knowledge-loop surfaces (active memory)

- @.agent/memory/active/distilled.md
- @.agent/memory/active/field-notes.md
- `.agent/memory/active/patterns/README.md`, the pattern index, when you design a tripwire
- Your own platform's per-user memory and session logs, where it keeps any
  (`per-user-memory-is-a-buffer` gives the paths; on Codex also `~/.codex/history.jsonl`).

The operator profile, if this machine has one: [operator-profile](../../../.agent/skills/start-right/references/operator-profile.md)
says how it is pulled, checked and read. If there is none, say nothing of it.

### 4. Live state (operational memory) — authority order

Read all of them, in this order:

1. @.agent/memory/operational/repo-continuity.md
2. @.agent/memory/operational/threads/README.md
3. `.agent/memory/operational/threads/<slug>.next-session.md`, for any thread the session will touch
4. `.agent/state/collaboration/active-claims.json`
5. `.agent/state/collaboration/shared-comms-log.md`
6. `.agent/state/collaboration/conversations/*.json`, those open for your thread or area
7. `.agent/state/collaboration/escalations/*.json`, those open for your thread or area

Then read [choosing-the-mode](../../../.agent/skills/start-right/references/choosing-the-mode.md), solo or team: the solo test has
three reads of the claims and the comms. Before you register an identity, open a claim or write any
collaboration state, now or later in the session, read
[claims-and-identity](../../../.agent/skills/start-right/references/claims-and-identity.md).

When you take over from another session, read what the human engineer wrote in the last day, in their
own messages and not only in the handover, before you propose anything to them.

### 5. Active plans

Read the active plan(s) named in the thread's next-session record.

### 6. Live branch state

```bash
git status --short
git log --oneline --decorate -5
```

### 7. Before the first edit

Read [commitments](../../../.agent/skills/start-right/references/commitments.md) and tell the human engineer your landing target and
what will show that the session is finished. Read [human-and-host](../../../.agent/skills/start-right/references/human-and-host.md):
who the human is, and whether the host is healthy.

In any plan that is not trivial, put points at which the session reads the directives of step 1
again.

If `.agent/practice-core/incoming/` holds any file but `.gitkeep`, tell the human engineer.

Before authoring any work-slicing, plan step, or PR, read
`PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md`
(practice-core decision records): round budgets bind at authoring time.

## Failure Handling

If a file this workflow names is missing, refused or unreadable, report its exact path, apply
the rest and carry on. If you cannot run a procedure you were asked for by name, say so first,
and never give a conclusion of your own as its result.

In a team, the controller gives an agent no implementation work until it has reported the reading
order above (its foundation) complete. An agent that still cannot complete it, after reporting any
unreadable file as above, stops, and says through comms what blocks it. If the controller and a team
member disagree about responsibility boundaries, open a focused sidebar or decision thread rather
than widening source ownership silently.
