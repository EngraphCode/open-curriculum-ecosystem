---
id: local-state-lessons-integration
node_type: delivery
name: "Local-state lessons: integration and removal"
overview: "Sketch for the separate integration process: home or reject every lesson in the lessons data file, then delete the file and its tooling together."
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

Every lesson in `.agent/memory/operational/local-state-lessons.json` is homed in the Practice or
in OCE, or rejected with its reason, and the file and its gate are gone.

## User groups and value

- Every later session: the lessons fire where they act, by the `graduate` skill's step 7b.

## Mechanism

For each lesson the integration process either writes its home and removes it in the same pull
request, or removes it as rejected in a pull request whose description gives the reason. Because
the validator refuses an empty or absent data file, the pull request that removes the last lesson
deletes the data file and the tooling together (design §4).

## Acceptance criteria (each with a proof — required)

1. `.agent/memory/operational/local-state-lessons.json` is gone, and so are
   `agent-tools/src/validators/local-state-lessons/` and its command in `repo-validators:check`.
   Proof: `repo-safe`, the tree at the last pull request's merge.

## Out of scope

- Extraction: the nodes this one depends on.
