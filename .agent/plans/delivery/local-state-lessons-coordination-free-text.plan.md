---
id: local-state-lessons-coordination-free-text
node_type: delivery
name: "Local-state lessons: the free text of heartbeats, claims and the commit queue"
overview: "Read the distinct free-text values of heartbeat bodies, claim intents, closure summaries and notes, and commit-queue notes, and extract their unhomed lessons."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: outcome-informed-practice-learning
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: local-state-lessons-earlier-checkout-files
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: the free text of heartbeats, claims and the commit queue

Order 3 of §7 of
[the design](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md).

## Goal

Every distinct free-text value of these records in the earlier checkout has a reading, and every
lesson among them is in the lessons file. Counts of 2026-12-21: 710 distinct heartbeat bodies,
1,995 claim intents, 1,958 closure summaries, 6 claim notes, 378 commit-queue notes.

## User groups and value

- The integration process: the lessons that leaked into records nobody reads, where a
  2026-12-21 check found substance in about one value in twelve.

## Mechanism

A fleet the Coordinator starts, by `.agent/rules/fleet-design-review-before-expensive-fleets.md`:

1. A script extracts the distinct values, normalises ids, hashes, branch names and times,
   deduplicates, and writes batches of about 20k tokens, each value carrying its locator and
   timestamp.
2. One pilot batch is run and measured; the launch record gives estimate, pilot, the yield
   sample, tier per phase and the budget, which the script enforces.
3. Readers on the medium tier return per value `substance | record-of-work | metadata` with a
   one-line reason, nothing else; their returns are working material, cited nowhere.
4. The strong-tier writer opens the source of every value marked substance and applies the
   `graduate` method of order 1; it hand-reads 50 values marked record-of-work, and one
   substantive value among them sends that batch to the next tier.
5. The estimate's doubled figure is past the ~500k line, so the rule's small adversarial
   design review runs, and its verdicts go to the owner with the price, before launch.

## Acceptance criteria (each with a proof — required)

1. Every batch has its readers' returns, and the run reports tokens per phase from the run
   record. Proof: `owner-held`, the Coordinator reads the launch and end records.
2. The recall hand-sample is recorded with its result. Proof: `owner-held`, as above.
3. The lessons file validates; `pnpm check` is green; the pull request is merged. Proof:
   `repo-safe`, `repo-validators:check` and the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request for the writer's lessons, prose-class, round budget 2. Estimate 450k tokens,
  tripwire 900k, reset from the pilot.

## Out of scope

- The schema change that removes these fields (design §10): a separate delivery.
- The seat checkout's five claims, read in order 1.
