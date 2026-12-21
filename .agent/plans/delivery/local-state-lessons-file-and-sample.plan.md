---
id: local-state-lessons-file-and-sample
node_type: delivery
name: "Local-state lessons: the file, its gate, and the first sample"
overview: "Land the strict-schema temporary lessons file, its validator and append script, with the lessons of a small sample carried whole to their end."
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

# Local-state lessons: the file, its gate, and the first sample

The design is
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md);
its §4 is the schema, §5 the process and §6 the screen. This node is order 1 of its §7.

## Goal

`.agent/memory/operational/local-state-lessons.json` exists, held by a strict schema that
`repo-validators:check` enforces, and holds the lessons of the sample, so the owner and the
Coordinator can read what a lesson looks like before the rest is run.

## User groups and value

- The integration process: a validated file it can rely on without the sources.
- The owner and the Coordinator: a sample read whole, from which the rest is priced.

## Mechanism

The method is the `graduate` skill in `dedicated-knowledge-curation` mode: steps 3 and 3a for
the sources, `references/buffers.md` for the verdicts and the probe, step 7's local-facts rule
for the wording. The work stops before step 7b's homing act.

1. Schema, validator and append script under `agent-tools/src/validators/local-state-lessons/`,
   red-first: the unit tests state each refusal of design §4 (unknown field, bad id, basis and
   evidence count disagreeing, a missing home path, a duplicate evidence item, an empty
   `lessons` array, a home path or a secret-shaped string). The append script assigns ids and
   merges evidence into a lesson the seat names.
2. The sample, read first-hand: the seat checkout's 8 comms events, its 5 closed claims, the
   non-empty `custom_instructions` of its pre-compact observations, and its worktree output
   files; five handoff records of the earlier checkout not named in the 2026-10-01 indexes,
   chosen by the inventory script for spread of date and size; 100 distinct claim texts
   (intents and closure summaries) drawn by script across the date range.
3. Each item through discover, assess, identify, extract (design §5) and the screen (§6).

## Acceptance criteria (each with a proof — required)

1. The validator refuses each malformed shape of design §4. Proof: `repo-safe`, its unit tests.
2. The file validates, and `pnpm check` is green. Proof: `repo-safe`, `repo-validators:check`.
3. Every sample item has a verdict, and the hand-back gives the count per verdict and per
   source kind. Proof: `owner-held`, the Coordinator reads the hand-back against the file.
4. No lesson names a person, carries internal or partner material, a home path or a secret.
   Proof: `repo-safe` for the mechanical part (validators, secret scan); `owner-held` for the
   rest, the owner reading the pull request.
5. The pull request is merged. Below a draft pull request the work is neither done nor safe.
   Proof: `repo-safe`, the merge commit on `main`.

## Todos (optional; proofs on todos optional)

- One pull request, code-and-prose, round budget 2 (PDR-132), intake contract declared at open
  (PDR-140). Estimate 150k tokens, tripwire 300k.

## Out of scope

- Homing any lesson: the integration process does that.
- Deleting or moving any event in either checkout: design §9 Q4 decides when.
