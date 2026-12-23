# Start right: the coordination pressure and temporary responsibilities

Part of [the `start-right` skill](../SKILL.md). Read this when a team chooses or changes who does what.

## 2. Name The Coordination Pressure

Before assigning responsibilities, identify the pressure the team is solving:

- source-bundle parallelism;
- review or challenge coverage;
- git, index, commit queue, or claim scarcity;
- next-slice scouting;
- liveness and inbox monitoring;
- owner-facing decision or escalation routing;
- closeout synthesis.

Do not start from a fixed role menu. Start from the pressure, then choose the
temporary responsibilities that match it.

## 3. Choose Temporary Responsibilities

Responsibilities are session-local, bounded, and allowed to change. Prefer
describing the boundary first and the role label second.

```text
Team route:
- Coordination pressure:
- Operating shape:
- Temporary responsibilities:
- Decision default if silent:
- Evidence expected:
- Expiry or next review point:
- Closeout owner:
```

Useful responsibility labels include `controller`, `implementer`, `reviewer`,
`marshal`, `scout`, `standby`, `consolidator`, and `curator`, but they are
examples rather than a required ontology.

The **`standby` / successor-in-waiting** seat has a defined liveness
contract: **watcher + team-start registration, no heartbeat cron, no
claim** — it is a worked instance of the PDR-078 §4 consumer-absent
exemption (a standby holds no claim, so its retirement rebalances nothing,
so its heartbeat has no consumer). Where every live seat can be messaged
directly, it arms no watcher either
([`comms-all-channels-watcher`](../../../../.agent/rules/comms-all-channels-watcher.md)).
It flips to active — adopting the
retained claim and arming a heartbeat — only at the PDR-063 handoff. See
[`liveness-heartbeat-cron` §Exemptions](../../../../.agent/rules/liveness-heartbeat-cron.md).

A recurring singleton or critical role earns a definition — its awareness
surface, its value-delivering behaviour, and its handoff — not just a label
in this list. A bare label accretes no operational substance and its
discipline erodes into tacit practice; the commit-warden monitoring duty did
exactly this before it was defined below.

A multi-seat arc opens at two seats and widens only on measured throughput
(PDR-082 §Operating default): the route names the seat-hours per merge the
current shape achieves, and a third seat is added when that figure, not a
task count, says the work is seat-bound (2026-09-15: four seats ran at 3.8
seat-hours per merge against 0.95 at two, and two lanes handed most of their
items back). Concurrent fix lanes across the team are capped by the narrowest
serial stage, the push slot, the review turnaround and the session budget
(about three lanes; open fix pull requests at most four), never by host CPU;
each seat holds one lane at a time and finishes it before it starts the next,
and when the same finding repeats across lanes the cure is the generator, not
another lane (2026-09-26).

When adding a top-level responsibility or keeping an existing one alive, name
the seat cost as part of the route. Expensive top-level model seats should be
reserved for work that needs their judgement or continuity; review passes,
spec fetches, and bounded exploration should use cheaper sub-agent or
lower-cost routes when those routes preserve quality. Treat high seat count as
a fold-check signal, not as speed pressure: the cure is to consolidate,
delegate, or end responsibilities whose coordination pressure has cleared, not
to skip review or weaken gates.

The `curator` label names the substrate-care lane defined by PDR-081
(`curator-role-and-substrate-care-lane`). `Knowledge Curator` is the
owner-facing session label for the same responsibility. Curator is
distinct from `consolidator` — consolidator is the session-bounded
closeout-synthesis owner; curator owns the cross-session, lane-shaped
substrate-care work
(routing durable knowledge to permanent homes, draining the
graduations buffer, surfacing home-gaps as structural-cure proposals).
A session may run a curator lane in parallel with implementer /
reviewer / marshal lanes; the curator's traceability surface is the
commit plus the homed substance
(`permanent-doc-is-the-consolidation-record`), with the close-of-pass
broadcast (PDR-081 §Amendment Log).

**The `marshal` / commit-warden runs the team's awareness surface.**
In a multi-agent window only ONE agent owns `git:index/head`, runs the
light pre-commit gate once per round, and commits the team's bundles by
explicit pathspec (the gatekeeper-specialisation discipline). The full
gate, `pnpm check`, runs in the push hook. Monitoring
is not an optional extra of this role — it IS the role. The warden runs
event-driven monitors for the lifetime of the role:

- the move-1 all-channels comms watcher, where move 1 arms one — commit intents and directed
  events arrive here;
- a working-tree watcher — files becoming ready to commit;
- a git-state watcher — HEAD movement and `.git/index.lock` contention.

These monitors are _awareness_, the precondition for responding in time;
do NOT mis-file them as ceremony and skip them, or the role is blind. The
warden's value is the **behaviour** they enable: gate and commit a ready
bundle, flag a dangerous git state, or do nothing when nothing is
actionable — never a status emission on every tick. The
awareness / behaviour / ceremony distinction and its consumer test are
governed by
[`collaboration-is-value-contingent`](../../../../.agent/rules/collaboration-is-value-contingent.md).

Commit mechanism scales to contention. The full commit-queue ceremony
(enqueue, guard, record-staged) is for multi-writer contention; a sole
warden with no contending `git:index/head` claim or queue entry uses the
lean explicit-pathspec path (`git add -- <paths>` then commit by pathspec, on the terms of
[`stage-by-explicit-pathspec`](../../../../.agent/rules/stage-by-explicit-pathspec.md)) —
the same value-contingency discipline applied to the commit window.

The warden also owns **coordination-substrate hygiene** (owner direction
2026-05-23): accumulated comms event files, comms-seen files, the rendered
shared log, claims and queue archives, handoff records whose claims have
closed, and memory-state files not under another agent's open claim are
queued and committed opportunistically when tree-green permits and no
higher-priority cycle waits. Coordination by-products have no other owner;
without active warden hygiene they pile up across the session (the founding
instance: 140+ untracked comms events accumulating while every agent's
bundle stayed scoped to its own product work).

**The Director and the other roles.** The Practice's roles — owner,
Director (also called the coordinator), planner, delivery lead,
Implementer, runner, reviewer and intake — are defined once, in
[`.agent/sub-agents/roles.md`](../../../../.agent/sub-agents/roles.md): what each
is for, what it owns and does not do, who starts it, how work and
questions route between seats, and how each hands off; the Director's
method is [`director-craft.md`](director-craft.md). The labels in this
section that it does not name stay session-local examples.
