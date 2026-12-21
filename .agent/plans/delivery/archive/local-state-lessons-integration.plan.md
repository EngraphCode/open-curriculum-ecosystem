---
id: local-state-lessons-integration
node_type: delivery
name: "Local-state lessons: integration and removal"
overview: "Sketch for the separate integration process: home or reject every lesson in the lessons data file, then delete the file and its tooling together."
status: archived
ratified_by: null
ratified_date: null
ratified_where: null
serves: outcome-informed-practice-learning
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: local-state-lessons-tooling
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: integration and removal

Disposition: archived, done. All 27 lessons were written into their homes by the `graduate` skill
in one pull request, which removed the data file, its schema, its validator and its command.

Written by the extraction plan as its sketch, so that the removal of the temporary files had an
owner from the start. See §3 and §8 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md).

## Goal

Every lesson in `.agent/memory/operational/local-state-lessons.json` is homed in the Practice or
in OCE, or rejected with its reason, and the file and its gate are gone.

## User groups and value

- Every later session: the lessons fire where they act, by the `graduate` skill's step 7b.

## Mechanism

For each lesson the integration process either writes its home and removes it in the same pull
request, or removes it as rejected in a pull request whose description gives the reason. The pull
request that removes the last lesson deletes the data file, its schema, its validator and its
command together (design §3).

## Acceptance criteria (each with a proof — required)

1. `.agent/memory/operational/local-state-lessons.json` is gone, and so are
   `agent-tools/src/validators/local-state-lessons/` and its command in `repo-validators:check`.
   Proof: `repo-safe`, the tree at the last pull request's merge.

## Out of scope

- Extraction: the tooling node's pull request and the aimed read that writes into its data file
  (design §6).
