---
id: local-state-lessons-sample
node_type: delivery
name: "Local-state lessons: the first sample"
overview: "Read a small sample first-hand to its end, write its lessons in the lessons data file, and lock the enums to what it needed."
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
  - plan: local-state-lessons-earlier-pass-residue
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: the first sample

Disposition: archived, not run as written. Its question, what a lesson in local state looks like
and how often one occurs, was answered by the three seeded random samples of design §4 and §5;
their six lessons go into the data file on pull request #471.

Order 3 of §7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md). The method is the `graduate` skill in
`dedicated-knowledge-curation` mode, stopping before step 7b's homing act. Not among the three steps the owner approved on 2026-12-21: he decides it once those report their measured costs (design §7, Order).

## Goal

The lessons data file holds the sample's lessons and the enums are locked, so the owner and the Coordinator
read what a lesson looks like before any fleet scales.

## User groups and value

- The owner and the Coordinator: the go/no-go of design §7, from a sample read whole.

## Mechanism

1. The inventory script lists the sample's locators, which its pull request's description
   records for every later inventory to exclude (design §4, overlap rule): the seat checkout's comms
   events, closed claims, the non-empty `custom_instructions` of its pre-compact observations and
   its worktree output files; three earlier handoff records spread by date and size; 100 distinct
   claim texts drawn across the date range.
2. Each item through discover, assess, identify, extract (design §5) and the screen (§6), with
   the second reader of §6 before merge. The assess step tells three kinds apart (design §5, the bar): an applicable lesson (something learned that changes how work is done, statable without the particulars of this repository's situation at a moment), repository state (what was the case at a time) and repository configuration (a setting, a value, a path, a credential's location). State and configuration are not lessons and are not extracted; unlanded work still goes to the unlanded-work node.
3. The enums are locked to what the sample needed; if more than one in five sample lessons needed
   a value outside them, the schema is revised here.

## Acceptance criteria (each with a proof — required)

1. The coverage script finds every recorded locator with a verdict or a drop reason. Proof:
   `repo-safe`, the coverage table and the script's pass line in the pull request's description (design §7, records of the runs).
2. The data file passes the lessons validator's command in `repo-validators:check` and
   `pnpm check` is green. Proof:
   `repo-safe`, CI.
3. The privacy second reader's verdict is on the pull request, and the owner has read the
   lessons. Proof: `owner-held`, the owner, recorded in the pull request's review.
4. The pull request is merged. Proof: `repo-safe`, the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request, prose-and-code, round budget 2. 1.2M tokens, tripwire 2.3M.

## Out of scope

- Deleting or moving any event in either checkout.
