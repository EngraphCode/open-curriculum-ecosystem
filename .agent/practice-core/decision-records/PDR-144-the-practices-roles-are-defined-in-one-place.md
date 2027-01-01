---
pdr_kind: governance
---

# PDR-144: The Practice's Roles Are Defined in One Place

**Status**: Accepted (owner-directed, 2026-12-20); amended 2026-12-20 — the file moves to
`.agent/sub-agents/`, beside the agent definitions, and stays a Core member; amended 2026-12-22
(owner-directed): clause 6 names the work the Director does itself; amended 2026-12-23
(owner-directed): clause 6 adds the merge of a finished pull request; amended 2026-12-24: the
Coordinator, one for each lane, takes the Director's place in clauses 1 and 6 and in the rationale,
with the Lead Coordinator as its variant, and the delivery lead goes, because several Coordinators
now work side by side, which a contract for one Director did not allow for (the owner approved on
2026-12-23 that no Director role is defined and that the delivery lead is dropped; the wording is
agents'); amended 2026-12-29 (owner-directed): the Goal Aligner is a new role, and the Lead
Coordinator is a role of its own, no longer a variant of the Coordinator, in clause 1; the Goal
Aligner also asks whether the work progresses towards each goal, and only a clear yes passes;
amended 2026-12-30 (owner-directed): the Goal Aligner reports on alignment alone, and the Lead
answers for progress; amended 2026-12-30 (owner-directed): the Goal Aligner is renamed the Goal
Alignment Reporter, the goals have three signatures, and the Lead looks at the progress after each
report; amended 2026-12-30 (owner-directed): the Lead and the owner write and sign the goals, with two
signatures, and the Reporter only checks and reports, started afresh by a hook for each check;
amended 2027-01-01 (owner-directed): the Goal Alignment Reporter goes, with its check, and the current
goal is a view of the plans, one path from the vision to the live delivery plan, with no goal outside them
**Date**: 2026-12-20
**Supersedes**: [PDR-071](PDR-071-coordinator-allocates-without-gating.md),
[PDR-074](PDR-074-director-value-is-mind-coherence-per-owner-attention.md),
[PDR-075](PDR-075-director-substrate-writing-discipline.md),
[PDR-083](PDR-083-director-pure-direction-only-boundary.md) and
[PDR-117](PDR-117-director-and-implementer-roles.md)
**Related**:
[PDR-003](PDR-003-sub-agent-protection-of-foundational-practice-docs.md)
(a subagent does no work on the foundational files);
[PDR-007](PDR-007-promoting-pdrs-and-patterns-to-first-class-core.md)
(the Core package grows by explicit decision; this is one);
[PDR-063](PDR-063-mid-cycle-retirement-protocol.md) and
[PDR-064](PDR-064-coordinator-handoff-two-moments.md) (how a seat retires and how the Director
hands over);
[PDR-121](PDR-121-planning-vocabulary.md) (the plan types a job is drawn from).

## Context

Agents in a team need to know, for the seat they hold, what it owns, what it leaves to others,
whom it may start and how it hands back. The Director and the Implementer had definitions spread
across several records, one with many dated amendments, and owner rulings made since then govern
who carries out work and who may start agents. The other roles a team uses (planner, delivery
lead, runner, reviewer, intake) had no definition in the Practice, and agent definitions had to
state their own.

Why a team has a Director at all is the owner's, 2026-10-02, as recorded from the day's
messages: "Note that one important aspect of that is context preservation over longer timescales,
in order to provide team level continuity, which means that strategic decisions are shared but
most implementation work should be delegated. Operating at different scales allows the team as a
whole to remain cohesive even as individual agents rotate in and out, that is one of the primary
reasons for a Director role existing."

The owner, 2026-12-20, first-hand: "Agree, but I want a single source of truth defining Director,
Coordinator, Implementer, and we agreed there were other key roles as well." The owner asked in
the same message for that source to exist in the Practice and for a new PDR, pointing to it, to
supersede PDR-117. The same day the owner chose that it supersede the other records that defined
the Director as well.

## Decision

1. **One file defines the roles.** `.agent/sub-agents/roles.md` is the single
   definition of the Practice's roles: owner, Lead Coordinator, Coordinator,
   planner, Implementer (with the builder as a kind of Implementer), runner, reviewer (with
   the adjudicator as a kind of reviewer) and intake. It sits with the agent definitions that
   instantiate the roles, under `.agent/sub-agents/`, and travels as a member of the Core package
   at that path (the owner, 2026-12-20).
2. **Every role is written in one ontology.** The file names the fields of a role (what it is
   for, what it owns and does not do, who starts it and what it starts, its checks, how it hands
   back and hands off, its variants, its craft and its tier), with what each states and its
   constraints, and every role carries them, so that roles compare field by field. A clause that
   holds for more than one role is written once, in a shared section: checks, routing, briefs,
   handoff, lanes and the conduct of every seat. An entry is a contract; how a role is done well
   lives in its craft, outside the file (the owner, 2026-12-20, on the Director's entry: "it
   should have the same level of detail as the other roles").
3. **A role is a contract; an agent definition launches it.** Each agent definition instantiates
   exactly one role, or a variant, adds only its domain, prompt, tools and model, narrows and never
   redefines the role, and enforces on its platform what the role forbids where it can. A host's
   register of definitions names the role of each.
4. **It is a Core file.** Roles are portable doctrine, so the file travels with the Core package
   and the contract surfaces that list the package name it.
5. **Everything else cites it.** An agent definition, skill or rule that concerns a role cites the
   file and adds only what its own surface needs, such as a platform's tool list or a host's
   channel. A change to a role's contract is made in the file.
6. **The Coordinator delegates the work and starts its delegates.** The Coordinator coordinates and
   delegates (the owner, 2026-12-19); the only work it does itself is editing the foundational
   documents (PDR-003), writing its own checkpoint, handoff and session records, looking
   things up with searches and read-only commands (the owner, 2026-12-22), and running the
   host's own merge command, where it waits for the checks and refuses when one
   fails, once for a finished pull request (the owner, 2026-12-23).
   It starts Implementers and the other working roles, as
   subagents or sessions, and every review, each for one briefed job. A subagent starts
   only runners for job cards and Cricket suites, which start none (the owner, 2026-12-20), and
   does no work on the foundational files (PDR-003).
7. **The guard.** A role that starts seats routes each job so that it overlaps no live peer's
   work, judged by coherence surface; an Implementer that finds overlap stops and asks its starter
   before any commit.
8. **PDR-071, PDR-074, PDR-075, PDR-083 and PDR-117 are superseded by this record**, each a
   definition of the Director or the Implementer that `.agent/sub-agents/roles.md` now holds.

## Rationale

- **One source.** A reader who must assemble a role from a record and its amendments, and weigh
  them against later rulings, can act on a clause that no longer holds. One file, kept current,
  is read whole and acted on.
- **Definitions beside the agent definitions, not inside them.** Agent definitions are written per
  role and rendered per platform; where each states its own doctrine, the copies drift. Citing one
  file keeps them aligned.
- **Depth one.** The owner keeps sight of every agent running when no subagent starts another;
  each Coordinator, starting every agent of its lane, is where that sight is held.

## Consequences

- The Core package's contract surfaces list `.agent/sub-agents/roles.md`.
- Records, rules, skills and directives that cite a superseded record for a role cite
  `.agent/sub-agents/roles.md`.
- The host's register of agent definitions cites `.agent/sub-agents/roles.md` and names the role each
  definition instantiates.
