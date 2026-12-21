---
id: local-state-lessons-integration
node_type: delivery
name: "Local-state lessons: integration and removal"
overview: "Sketch for the separate integration process: home or reject every lesson in the shards, then delete the shards and whatever tooling was kept for them."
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
  - plan: local-state-lessons-earlier-checkout-files
    kind: blocking
  - plan: local-state-lessons-coordination-free-text
    kind: blocking
  - plan: local-state-lessons-comms-stream
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: integration and removal

Owned by the separate integration process the owner named; written by the extraction plan as
its sketch, so that the removal of the temporary files has an owner from the start. See §4 of
the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md).

## Goal

Every lesson in `.agent/memory/operational/local-state-lessons/` is homed in the Practice or in
OCE, or rejected with its reason, and the files and their gate are gone.

## User groups and value

- Every later session: the lessons fire where they act, by the `graduate` skill's step 7b.

## Mechanism

The integration process merges lessons met in more than one shard, then for each lesson either
writes its home and removes it in the same pull request, or removes it as rejected in a pull
request whose description gives the reason. An emptied shard is deleted, and the pull request
that empties the last shard deletes the folder and whatever tooling the tooling node kept (design
§4).

## Acceptance criteria (each with a proof — required)

1. No file remains under `.agent/memory/operational/local-state-lessons/`, and nothing remains of
   the tooling the tooling node kept (among the candidates: `agent-tools/src/validators/local-state-lessons/`,
   `.agent/reports/agentic-engineering/local-state-lessons-runs/` and a
   `validate-local-state-lessons` entry in `repo-validators:check`). Proof: `repo-safe`, the tree
   at the last pull request's merge.

## Out of scope

- Extraction: the nodes this one depends on.
