---
id: local-state-lessons-comms-stream
node_type: delivery
name: "Local-state lessons: the earlier checkout's comms stream"
overview: "Read every narrative and directed comms event of the earlier checkout by the fleet, in time-contiguous windows, into the lessons data file."
status: archived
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
  - plan: local-state-lessons-tooling
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: the earlier checkout's comms stream

Disposition: archived, not to be run. A seeded sample of 40 of the 5,320 events found 2 lessons,
both partly homed (design §5), and the Director decided that no fleet is run on any body
(design §6).

§7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md): its rules 1 to 8 are this node's mechanism. Not among the three steps the owner approved on 2026-12-21: he decides it once those report their measured costs (design §7, Order).

## Goal

Every narrative and directed event of the earlier checkout has a judgement, every lesson among them is in the lessons data file, and recall is measured.

## User groups and value

- The integration process: the lessons of the whole comms stream.
- The owner: the stream is read before it is deleted.

## Mechanism

1. Windows of at most 50 KB in time order, reply chains kept together, in two partitions offset
   by half a window, read by medium-tier readers briefed as design §7 says ("The existing
   instrument").
2. The fleet, started by the Coordinator after the pilot and the fleet design review, with the
   strong-tier judgement of every flag, the recall measure against the earlier-pass calibration set and
   the sample, and the residue rule; this node's Implementer writes.
3. The assess step tells three kinds apart (design §5, the bar): an applicable lesson (something learned that changes how work is done, statable without the particulars of this repository's situation at a moment), repository state (what was the case at a time) and repository configuration (a setting, a value, a path, a credential's location). State and configuration are not lessons and are not extracted; unlanded work still goes to the unlanded-work node.

## Acceptance criteria (each with a proof — required)

1. Every event has two reader rows and, where flagged, a strong-tier judgement; every
   stratum's recall is nine in ten or better and its agreement share at or above the pilot's
   mark, or its strong-tier re-read is done. Proof: `repo-safe`, the coverage table, the recall and agreement figures and the script's pass line in the pull request's description (design §7, records of the runs).
2. The data file passes the lessons validator's command in `repo-validators:check`, `pnpm check` is green, the privacy second reader's verdict is on the pull
   request, and it is merged. Proof: `repo-safe`, CI and the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request: its fleet share of design §7, reset from the pilot.

## Out of scope

- Heartbeat events: `local-state-lessons-coordination-free-text` reads their distinct bodies.
