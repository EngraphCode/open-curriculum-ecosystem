---
id: local-state-lessons-reader-variant
node_type: delivery
name: "Local-state lessons: the corpus-analysis reader variant"
overview: "Give the corpus-analysis map stage a lesson-and-unlanded-work prompt and a leaf variant with the fleet row shape, so the three fleets have a reader."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: outcome-informed-practice-learning
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-21
---

# Local-state lessons: the corpus-analysis reader variant

Order 1 of §7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md); the instrument of its §7 ("The existing instrument") and its rules 2 and 3. Approved by the owner on 2026-12-21 as part of the second of the three approved steps, within their cap of about 2M tokens in all.

## Goal

The map stage can run as the fleets' reader: the bar for a lesson of design §5 with its three kinds (repository state and configuration are not lessons), the definition of
unlanded work, the instruction to flag generously, and the row shape of rule 3, with the join
checks.

## User groups and value

- The three fleet nodes: one tested reader, built before any pilot.

## Mechanism

In `agent-tools/src/corpus-analysis/`, red-first: the prompt, the leaf schema variant with its
conformance test, the units of at most 50 KB in two partitions offset by half a unit, and the join
script (one row per item, ids the unit's, pointer words found, passages copied). Reduce and
validate are not used.

## Acceptance criteria (each with a proof — required)

1. The variant's and the join script's tests pass, each having failed first. Proof: `repo-safe`,
   the unit tests and the commit order.
2. The pull request is merged. Proof: `repo-safe`, the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request, code-class, round budget 2. 150k tokens, tripwire 300k.

## Out of scope

- Running any fleet.
