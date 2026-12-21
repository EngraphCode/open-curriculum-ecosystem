---
id: local-state-lessons-tooling
node_type: delivery
name: "Local-state lessons: do the files need tooling?"
overview: "Answer 'do we need tooling here?' for the temporary lessons shards, and build only what a named failure requires."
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

# Local-state lessons: do the files need tooling?

Order 1 of §7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md); its §4 is the shape, what must hold and the candidate checks, §6 the screen. Approved by the owner on 2026-12-21 as part of the second of the three approved steps, within their cap of about 2M tokens in all.

## Goal

The owner, 2026-12-21: "I want the lesson file's tooling to be kept to an absolute minimum, and to
start with the question "do we need tooling here?"". This node answers that question and builds
only what a named failure requires.

## User groups and value

- The extraction nodes: a write path no heavier than the failures it prevents.
- The integration process: shards it can trust without the sources.

## Mechanism

1. The default: the lessons are data files in the shape of design §4, checked by what OCE already
   has (prettier, the `machine-local-paths` validator, the secret scan and gitleaks) and by the
   writer's and the privacy reader's reading.
2. Each candidate the design names (a zod schema with its validator, an append script, the
   write-time recomputing checks, wiring into `repo-validators:check`, the runs files, the program
   checks of the privacy screen) is kept only with one line saying what goes wrong without it and
   why an existing check or the writer's and reviewer's reading does not cover it. A candidate
   without that line is removed from the design and the nodes.
3. Each check kept is built red-first.
4. Whatever the answer builds, the lessons files' schema is itself a structured data artefact (the
   owner, 2026-12-21: "all schemas and ontologies must be structured data"); its form (for example
   a JSON Schema file read by the validator, rather than a schema that exists only as code) is
   settled when the Coordinator gives the tooling its go.

## Acceptance criteria (each with a proof — required)

1. This node states, for each candidate, kept with its line or removed, and the design and nodes
   match. Proof: `repo-safe`, this file and the design at merge.
2. Each check kept has a test that failed before the code, and `pnpm check` is green. Proof:
   `repo-safe`, the unit tests, the commit order and CI.
3. The pull request is merged. Proof: `repo-safe`, the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request, round budget 2 (PDR-132). 150k tokens, tripwire 300k.

## Out of scope

- Any lesson: the extraction nodes write them.
