---
id: local-state-lessons-earlier-pass-residue
node_type: delivery
name: "Local-state lessons: what earlier passes left"
overview: "Open every earlier pass's working folder, read its outputs and residue lists whole, re-probe its verdicts, and build the fleets' calibration set."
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

# Local-state lessons: what earlier passes left

Disposition: archived. Its approved part is done: the "unhomed" and "still to write" lists were
read first-hand, 77 items and 3 lessons (design §5). The rest (109 rows of the 2026-10-01 pass's
table, the re-probe and the calibration set) is not to be run: the calibration set served only the
fleets, and no fleet is run (design §6).

Order 2 of §7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md), read before the sample and the fleets, because its result is the fleets'
calibration set and sizes it.

**What is approved.** The owner approved on 2026-12-21, as the third of three steps capped at about
2M tokens in all, only a measured read of the earlier passes' unhomed and still-to-write lists,
which records its tokens per file read. The rest of this node (the inventory of every file, the
other outputs and residue lists, the re-probe and the calibration set) waits on his decision,
made once the three approved steps report their measured costs.

## Goal

Every output, unhomed list, still-to-write list, owed list and open register of the earlier
passes has been read whole, its lessons are in the lessons data file, the error of earlier verdicts is
measured, and the fleets have a calibration set.

## User groups and value

- The integration process: lessons earlier passes found and left unwritten.
- The fleets: their calibration set and its size (design §7 rules 1 and 5).

## Mechanism

0. Approved first: the unhomed and still-to-write lists read whole first-hand, by step 2 below,
   with the tokens of each file recorded, so that the owner prices the rest from measured legs.
1. Inventory of `comms-analysis-2026-07-31/`, `-09-25/`, `-10-01/` and the 2026-09-06
   consolidation folder: every file classed as input, output or residue list by reading its head;
   74 residue files match by name today (2.2 MB), and the inventory finds the rest.
2. Outputs (among them the mapper outputs of 2026-10-01) and residue lists read whole first-hand,
   by the `graduate` method; an earlier verdict is a pointer, re-checked, never inherited. The
   assess step tells three kinds apart (design §5, the bar): an applicable lesson (something
   learned that changes how work is done, statable without the particulars of this repository's
   situation at a moment), repository state (what was the case at a time) and repository
   configuration (a setting, a value, a path, a credential's location). State and configuration
   are not lessons and are not extracted; unlanded work still goes to the unlanded-work node.
3. A seeded sample of 30 earlier "homed" verdicts re-probed, beside the measured error already
   recorded (about one in ten).
4. The calibration set: every comms event and handoff record an earlier first-hand read or this
   node ties to a lesson, and every event that read judged to hold none, with its window, listed
   by id in the pull request's description (design §7, records of the runs).

## Acceptance criteria (each with a proof — required)

1. The coverage script finds every inventoried file with a class and, for outputs and residue
   lists, a verdict per item. Proof: `repo-safe`, the coverage table and the script's pass line in the pull request's description (design §7, records of the runs).
2. The data file passes the lessons validator's command in `repo-validators:check`, `pnpm check` is green, the privacy second reader's verdict is on the pull
   request, and it is merged. Proof: `repo-safe`, CI and the merge commit.

## Todos (optional; proofs on todos optional)

- The approved read: within the cap of the three approved steps, about 2M tokens in all.
- The whole node: one pull request, prose-class, round budget 2. 11.9M tokens, tripwire 23.8M,
  reset from the approved read's measured legs; the lead steps back at the estimate.

## Out of scope

- Pure inputs of the passes (rendered windows, bundles, partitions, chunks, build scripts),
  dropped after their heads confirm them.
