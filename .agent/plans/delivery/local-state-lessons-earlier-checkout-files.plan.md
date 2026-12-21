---
id: local-state-lessons-earlier-checkout-files
node_type: delivery
name: "Local-state lessons: the earlier checkout's files"
overview: "Read first-hand the earlier checkout's state files, uncovered handoff records and agent-written reference files, and extract their unhomed lessons into the lessons file."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: outcome-informed-practice-learning
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: local-state-lessons-file-and-sample
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: the earlier checkout's files

Order 2 of §7 of
[the design](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md).
Its sources are the rows marked WP2 in the design's §3.

## Goal

Every file of those rows has a verdict, and each lesson that is unhomed, partly homed or
recurred despite its home is in the lessons file, screened.

## User groups and value

- The integration process: the lessons of files no pass has read, stated whole.
- The owner: the part of the earlier checkout no pass reached is accounted for before deletion.

## Mechanism

The `graduate` skill, as order 1 applies it, first-hand by one strong-tier seat.

1. Inventory by script: every file of the WP2 rows with its size, and the handoff records not
   named in the 2026-10-01 indexes, found by matching file names against those indexes.
2. The state files, the archived handoffs, conversations and sidebars, the newest handoff record
   not read on 2026-12-13, the agent-written `reference-local/` files and the prose files of
   `.claude/worktrees/` and `tmp/`: read whole.
3. The uncovered handoff records: five read first; if they yield no unhomed lesson the rest are
   accepted as swept by their era's passes, and the hand-back says so; if they yield, the rest
   are read in a second slice priced from the five, started at the Coordinator's go.
4. The 2026-09-06 consolidation's working folder: its pull request's merge is confirmed; only
   if it did not merge are its top-level notes read.
5. A `.diff` found in the worktrees is named to the Coordinator as work in one of the first
   three states, not read for lessons.

## Acceptance criteria (each with a proof — required)

1. The hand-back lists every inventoried file with its verdict or its dropped reason. Proof:
   `owner-held`, the Coordinator reads it against the inventory script's output.
2. The lessons file validates with the new lessons, and `pnpm check` is green. Proof:
   `repo-safe`, `repo-validators:check`.
3. The pull request is merged (and the second slice's, if started). Proof: `repo-safe`, the
   merge commits.

## Todos (optional; proofs on todos optional)

- One pull request, prose-class, round budget 2. Estimate 250k tokens, tripwire 500k, before
  any second slice.

## Out of scope

- Organisation-internal and partner reference material, cloned repositories, logs, secrets
  (design §3, dropped).
- Homing any lesson.
