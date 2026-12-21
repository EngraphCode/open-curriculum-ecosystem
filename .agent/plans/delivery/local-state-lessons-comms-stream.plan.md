---
id: local-state-lessons-comms-stream
node_type: delivery
name: "Local-state lessons: the earlier checkout's comms stream"
overview: "Adapt the corpus-analysis map stage to lessons and unlanded work, then read every unassessed narrative and directed comms event by the fleet, in time-contiguous windows, into shard n5."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: outcome-informed-practice-learning
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: local-state-lessons-sample
    kind: blocking
  - plan: local-state-lessons-earlier-pass-residue
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: the earlier checkout's comms stream

§7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md): its rules 1 to 8 are this node's mechanism.

## Goal

Every narrative and directed event of the earlier checkout in a stratum rule 1 leaves unassessed
has a judgement, every lesson among them is in shard `n5`, and recall is measured.

## User groups and value

- The integration process: the lessons of the comms stream no seat read first-hand.
- The owner: the stream is read before it is deleted.

## Mechanism

1. First pull request: the corpus-analysis map stage gains a lesson-and-unlanded-work prompt and a
   leaf variant with the row shape of design §7 rule 3, red-first, with its schema conformance
   test; reduce and validate are not used.
2. Windows of at most 50 KB in time order, reply chains kept together, in two partitions offset
   by half a window, after rule 1's exclusion.
3. The fleet, started by the Coordinator after the pilot and the fleet design review, with the
   strong-tier judgement of every flag, the recall measure against the earlier-pass baseline and
   the sample, and the residue rule; this node's Implementer writes.

## Acceptance criteria (each with a proof — required)

1. The map variant's tests pass. Proof: `repo-safe`, its unit tests.
2. Every event in scope has two reader rows and, where flagged, a strong-tier judgement; every
   stratum's recall is nine in ten or better and its agreement share at or above the pilot's
   mark, or its strong-tier re-read is done. Proof: `repo-safe`, the coverage script's and the
   measure's results cited in the pull request.
3. The shard validates, `pnpm check` is green, the privacy second reader's verdict is on the pull
   request, and both pull requests are merged. Proof: `repo-safe`, CI and the merge commits.

## Todos (optional; proofs on todos optional)

- First pull request: 150k tokens, tripwire 300k. Second: its fleet share of design §7, reset from
  the pilot.

## Out of scope

- Heartbeat events: `local-state-lessons-coordination-free-text` reads their distinct bodies.
