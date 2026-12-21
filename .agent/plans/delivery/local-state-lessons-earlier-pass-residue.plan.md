---
id: local-state-lessons-earlier-pass-residue
node_type: delivery
name: "Local-state lessons: what earlier passes left"
overview: "Open every earlier pass's working folder, read its outputs and residue lists whole, re-probe its verdicts, and build the recall baseline for the fleets."
status: sketch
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

# Local-state lessons: what earlier passes left

Order 2 of §7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md), read before any fleet is scoped, because a pass's residue may show
that a stratum's gap is homing, not reading.

## Goal

Every output, unhomed list, still-to-write list, owed list and open register of the earlier
passes has been read whole, its lessons are in shard `n2`, the error of earlier verdicts is
measured, and the fleets have a calibration set.

## User groups and value

- The integration process: lessons earlier passes found and left unwritten.
- The fleets: their scope (design §7 rule 1) and their calibration set (rule 5).

## Mechanism

1. Inventory of `comms-analysis-2026-07-31/`, `-09-25/`, `-10-01/` and the 2026-09-06
   consolidation folder: every file classed as input, output or residue list by reading its head;
   74 residue files match by name today (2.2 MB), and the inventory finds the rest.
2. Outputs (among them the mapper outputs of 2026-10-01) and residue lists read whole first-hand,
   by the `graduate` method; an earlier verdict is a pointer, re-checked, never inherited.
3. A seeded sample of 30 earlier "homed" verdicts re-probed, beside the measured error already
   recorded (about one in ten).
4. The calibration set: every comms event and handoff record an earlier first-hand read or this
   node ties to a lesson, and every event that read judged to hold none, with its window, written
   to the run record.

## Acceptance criteria (each with a proof — required)

1. The coverage script finds every inventoried file with a class and, for outputs and residue
   lists, a verdict per item. Proof: `repo-safe`, the coverage table and the script's pass line in the node's runs file in OCE (design §7, records of the runs).
2. The shard validates, `pnpm check` is green, the privacy second reader's verdict is on the pull
   request, and it is merged. Proof: `repo-safe`, CI and the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request, prose-class, round budget 2. 11.7M tokens, tripwire 23.4M, reset from its first
  measured unit; the lead steps back at the estimate.

## Out of scope

- Pure inputs of the passes (rendered windows, bundles, partitions, chunks, build scripts),
  dropped after their heads confirm them.
