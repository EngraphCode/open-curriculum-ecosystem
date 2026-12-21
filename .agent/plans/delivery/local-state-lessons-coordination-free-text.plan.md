---
id: local-state-lessons-coordination-free-text
node_type: delivery
name: "Local-state lessons: the free text of heartbeats, claims and the commit queue"
overview: "Read every distinct free-text value of heartbeat bodies, claim intents, closure summaries and notes, and commit-queue notes by the fleet, and extract their lessons into shard n4."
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
  - plan: local-state-lessons-reader-variant
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: the free text of heartbeats, claims and the commit queue

The fleet of §7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md).

## Goal

Every distinct value (710 heartbeat bodies, 1,995 claim intents, 1,958 closure summaries, and the
notes and commit-queue notes, counted on 2026-12-21) has a judgement, and every lesson among them
is in shard `n4`; every value describing unlanded work is on the unlanded-work node's list.

## User groups and value

- The integration process: lessons that leaked into records nobody reads.
- The owner: unlanded work these records name is found before deletion.

## Mechanism

A script extracts the distinct values, folds ids, hashes, branch names and times, deduplicates,
and writes units of at most 50 KB, each value with its locator and timestamp. The fleet of design
§7 reads them, started by the Coordinator after its pilot and the fleet design review, with two readers, recall measure,
strong-tier judgement of every flag and residue rule; this node's Implementer writes.

## Acceptance criteria (each with a proof — required)

1. Every value has two reader rows and, where flagged, a strong-tier judgement. Proof:
   `repo-safe`, the coverage table and the script's pass line in the node's runs file in OCE (design §7, records of the runs).
2. Recall per field is nine in ten or better and the agreement share at or above the pilot's
   mark, or its strong-tier re-read is done. Proof: `repo-safe`, the figures in the node's runs file.
3. The shard validates, `pnpm check` is green, the privacy second reader's verdict is on the pull
   request, and it is merged. Proof: `repo-safe`, CI and the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request, prose-class. Its fleet share of design §7, reset from the pilot.

## Out of scope

- The schema change that removes these fields: `session-state-records-text-free`.
