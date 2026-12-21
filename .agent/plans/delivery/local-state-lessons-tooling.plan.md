---
id: local-state-lessons-tooling
node_type: delivery
name: "Local-state lessons: the files' schema, gate and append script"
overview: "Land the strict-schema temporary lessons shards' schema, validator and recomputing append script, with a fixture shard."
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

# Local-state lessons: the files' schema, gate and append script

Order 1 of §7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md); its §4 is the schema and the checks, §6 the screen.

## Goal

The schema, the validator wired into `repo-validators:check` and the append script exist, proven
red-first, with a fixture shard, so every extraction node writes through one gate.

## User groups and value

- The extraction nodes: one write path that refuses a bad quote, a wrong time or a missing home.
- The integration process: shards it can trust without the sources.

## Mechanism

1. Under `agent-tools/src/validators/local-state-lessons/`, red-first unit tests for each check of
   design §4: the validator's shape checks (closed fields, unique ids across shards, basis against
   distinct `origin` values, empty shard refused, the privacy patterns over every string including
   locators, the `reference-local/` allowlist); and the append script's write-time checks (a quote
   is a substring of the source bytes, `observed_at` matches the source's own field, every
   `home_today` path and `exists` candidate exists, every `new_under` directory exists, a
   normalised duplicate of a quote or statement in any shard is refused, ids assigned).
2. The provisional enums of design §4, and a fixture shard under the test tree, not in
   `.agent/memory/operational/local-state-lessons/`.

## Acceptance criteria (each with a proof — required)

1. Each refusal has a test that failed before the code. Proof: `repo-safe`, the unit tests and the
   pull request's commit order.
2. `pnpm check` is green. Proof: `repo-safe`, CI.
3. The pull request is merged. Proof: `repo-safe`, the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request, code-class, round budget 2 (PDR-132). 150k tokens, tripwire 300k.

## Out of scope

- Any lesson: the sample node writes the first.
