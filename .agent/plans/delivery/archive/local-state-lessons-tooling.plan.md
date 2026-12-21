---
id: local-state-lessons-tooling
node_type: delivery
name: "Local-state lessons: does the lessons file need tooling?"
overview: "Answer 'do we need tooling here?' for the temporary lessons file, and build only what the answer requires: one JSON Schema data file, one validator with a unit test, one command."
status: archived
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

# Local-state lessons: does the lessons file need tooling?

Disposition: archived, done. The tooling and the first 27 lessons merged with pull request #471.

§3 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md); its §2 is the bar and the screen. Approved by the owner on 2026-12-21.

## Goal

The owner, 2026-12-21: "I want the lesson file's tooling to be kept to an absolute minimum, and to
start with the question "do we need tooling here?"". This node answers that question and builds
only what the answer requires.

## User groups and value

- The extraction nodes: a write path no heavier than the failures it prevents.
- The integration process: a lessons file it can trust without the sources.

## The answer

**Needed**, under `agent-tools/src/validators/local-state-lessons/`:

- One JSON Schema (draft 2020-12) data file, which the validator reads: the schema is structured
  data (the owner, 2026-12-21: "all schemas and ontologies must be structured data").
- One validator with a unit test. Its code covers only what JSON Schema cannot express: unique
  ids; the evidence counts that `basis` requires (`observation` exactly one item, `recurrence` at
  least two); and two privacy refusals, an email address or a claude.ai address in any string.
- One short command, wired into `repo-validators:check`, which validates the data file in the
  gate: the test cache's inputs exclude `.agent/`, so a unit test alone would not run again when
  the data file changes.
- One data file, `.agent/memory/operational/local-state-lessons.json`, which the validator refuses
  when it is empty or absent.

**Not needed**: an append script, shards, runs files, an allowlist of `reference-local/` locators,
a reader variant. Home paths and secrets are already refused by the `machine-local-paths`
validator, the secret scan and gitleaks; quotes, times and duplicates are the writer's checks while
the sources exist, and privacy is also the privacy reader's (design §2).

**Fields.** `id` (`LSL-NNNN`); `statement`; `kind` (`rule`, `pattern`, `practice-decision`,
`architecture-decision`, `tool-behaviour`, `owner-ruling`); `evidence` (`checkout`, `locator`,
`observed_at`, and a quote or a paraphrase); `basis` (`observation`, `recurrence`,
`owner-ruling`, `validated`); `home_today` (`unhomed`, `partial`, `recurred-despite-home`);
`destination_class` (`practice`, `oce`). State and configuration are not lessons (design §2), so
no `kind` names a workspace quirk.

**When.** The tooling was built on pull request #471, with the command wired as the last segment
of `repo-validators:check`, and the first lessons were written into its data file there. That pull
request is merged.

## Mechanism

1. The schema data file, the validator and its unit test, red-first.
2. The command, wired into `repo-validators:check`.
3. The data file with the first lessons, in the same pull request.

## Acceptance criteria (each with a proof — required)

1. The validator refuses an empty or absent data file, a duplicate id, an `observation` without
   exactly one evidence item, a `recurrence` with fewer than two, and an email address or a
   claude.ai address in any string; each test failed before the code. Proof: `repo-safe`, the
   unit tests and the commit order.
2. The data file with the first lessons passes the command in `repo-validators:check`, and
   `pnpm check` is green. Proof: `repo-safe`, CI.
3. The pull request is merged. Proof: `repo-safe`, the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request, round budget 2 (PDR-132). 150k tokens, tripwire 300k.

## Out of scope

- Any lesson beyond the first: the extraction nodes write them.
