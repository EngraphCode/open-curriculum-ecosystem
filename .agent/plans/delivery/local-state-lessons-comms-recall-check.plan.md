---
id: local-state-lessons-comms-recall-check
node_type: delivery
name: "Local-state lessons: a recall check of the earlier comms sweep"
overview: "Body-read a stratified sample of the earlier checkout's analyst-swept comms events first-hand, extract any unhomed lesson, and widen only the strata whose sample yields."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: outcome-informed-practice-learning
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: local-state-lessons-coordination-free-text
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: a recall check of the earlier comms sweep

Order 4 of §7 of
[the design](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md);
its §5 fixes the sample and the rule.

## Goal

It is known, by first-hand reading, whether the analyst-swept parts of the earlier checkout's
comms stream hold unhomed lessons, and any found are in the lessons file.

## User groups and value

- The owner: the earlier sweep is tested rather than trusted, at the cost of a sample.
- The integration process: whatever the sample finds.

## Mechanism

`graduate` step 3a's sample composition, first-hand by one strong-tier seat.

1. A script draws 20 events from each of four strata (before 2026-09-25T11:17:35Z, by month
   2026-07, -08 and -09; and 2026-09-25 to 2026-10-03), always including every lane-closed,
   owner-word and directed event and every body over 4,000 characters the draw meets.
2. Each event is read whole and its candidate lessons probed as `buffers.md` says.
3. A stratum whose 20 yield no unhomed lesson is accepted as swept. A stratum that yields is
   read whole in a further slice, priced from this sample's measured tokens per event, started
   at the Coordinator's go.

## Acceptance criteria (each with a proof — required)

1. The hand-back gives, per stratum, events read, lessons found and the verdict accepted or
   widened. Proof: `owner-held`, the Coordinator reads it against the sampling script's output.
2. The lessons file validates; `pnpm check` is green; the pull request is merged. Proof:
   `repo-safe`, `repo-validators:check` and the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request, prose-class, round budget 2. Estimate 120k tokens, tripwire 240k, before any
  widening slice.

## Out of scope

- Events first-hand read by the 2026-12-12 pass, and heartbeats (order 3).
