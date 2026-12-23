---
id: agent-tools-that-cost-no-wrong-turns
node_type: strategic
name: 'Agent tools that cost no wrong turns'
overview: 'Every agent tool answers truly, wastes no run and follows one shared set of rules, so that an agent who knows one command knows them all.'
status: ratified
ratified_by: 'Jim Cresswell'
ratified_date: 2026-12-23
ratified_where: >-
  Owner question card answered 2026-12-23T12:44:02Z in the session of Drake guards Shimmer (13b069),
  answers verbatim "Yes, wording open" to the 21 shared rules as the standard every agent tool must end up
  meeting, replacing one older plan and narrowing another; recorded in the body of the pull request that carries this stamp.
serves: FRAME-1
impact_areas:
  - practice-and-estate
depends_on: []
tickets: []
last_updated: 2026-12-23
---

# Agent tools that cost no wrong turns

## Outcome

An agent asks any tool in this repository in the same way, gets an answer that is true, and is told the
next step when the answer is no.

The end is fixed: this is finished when every command, hook and check meets
[the shared rules for agent tools](../../../docs/engineering/agent-tools-rules.md). Commands that are
removed count as finished. The owner accepted the rules as the standard, and left their wording open until
they have been tried on one `merge-bot` command.

**What the ratification covers.** The owner's three answers and nothing else: the rules as the standard, with
`agent-tools-cli-ergonomics` replaced and `agent-tools-architecture-standard` narrowed; the five fixes; and the
six removals. The rest of this node is the Coordinator's proposal, his quoted words apart.

**What the acceptance did not start.** No tool is converted because of it. Each piece of work is a delivery
plan with its own ratification.

## User groups and value

- **Agents that build and land work.** No repeated run because an answer was untrue, a check came too late,
  or an error was buried.
- **Agents that write tools.** One declared form to fill in, instead of a sibling's habits to copy.
- **The owner.** Fewer questions that come from a tool's silence.

## The bet

The owner's wish and his reason, as he wrote them on 23 December 2026 at 09:44:26 UTC: "One part of the improvements I would like, consistent design throughout the agent tools, consistent CLI design from a shared contract, consistent public APIs, consistent error handling and logging, consistency everywhere and agent interacts with the agent tools system", and "Run the open questions through the decision matrix, I want a thorough job done on tools, a small friction will slow down work many, many times".

Small faults in tools are met many times, so mending them repays the work many times. The owner's aim, in
his words of 23 December 2026: "saving agents time and wrong turns first, with consistency as one way to do
that, with the constraint that consistency in a non-optional requirement that the system will not currently
meet".

That aim is his. The four choices below are the Coordinator's proposal, and were not on the question card that
he answered:

- **Time saved decides the order.** Untrue answers and wasted runs come first, then the most-used tools,
  then the rest. Rarely used tools come last and are still done.
- **The first busy tool tests the wording of the rules**, and not whether tools will be consistent. A rule
  that works badly there is changed before it spreads.
- **A tool is opened once where possible**, for its own faults and its consistency together.
- **Removal comes before conversion.** A command that nobody needs is removed by the owner's decision, and is
  then not converted. Low use alone is no reason.

Not done instead: one large conversion, which would hold back the repairs that agents need now; and repairs
alone, which would leave each tool to be learned separately.

## Success looks like

- No command, hook or check falls short of the shared rules.
- New entries in the friction register about untrue answers, late checks and buried errors stop arriving for
  the tools already mended.

**What this does not claim.** The time lost to any one friction has not been measured, so the order inside a
piece is judgement.

## Delivery

Delivery plans serving this node declare `serves: agent-tools-that-cost-no-wrong-turns`. Enumerate them by
search.

**Two older plans in the backlog change with this node:**

- [`agent-tools-cli-ergonomics`](../../plans-backlog-2026-07/agent-tooling/current/agent-tools-cli-ergonomics.plan.md)
  is superseded by it. None of its steps was started.
- [`agent-tools-architecture-standard`](../../plans-backlog-2026-07/agent-tooling/future/agent-tools-architecture-standard.plan.md)
  is narrowed. How failures are handled, how imports run between the tools' folders, how the shared rules are
  enforced and how the tools are brought to them are no longer its business. It keeps whether a tool runs from
  source or from a build, the package and the hook for the encoding check, which analysis tools belong in
  packages, and what else its text lists.
