---
name: oak-retrospective
description: "Run a deep post-mortem on a completed arc: a causal stack, a counterfactual test, and proposals with a warrant and a falsifier. Use at the owner's word after a significant arc closes, or when an arc's cost or shape surprised everyone."
---

<!-- Generated from `.agent/skills/cognition/retrospective/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Retrospective

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Run a deep post-mortem on a completed arc — a merged PR series, a finished lane, a resolved incident, a long review series — producing a durable record with a causal stack, a counterfactual test, honest credit, and proposals that each carry a warrant and a falsifier, routed through the PDR-130 lanes. Use at owner word after a significant arc closes, or when an arc's cost or shape surprised everyone and the estate should learn from the trajectory, not just the outcome.

**Governance**: a workflow in the
[skill-composition hierarchy](../../../.agent/skills/references/skill-composition.md).
Retrospective records live in `.agent/reports/agentic-engineering/`, dated
and named for the question the record answers. For a finished example, read
`.agent/reports/agentic-engineering/why-every-review-arc-hit-the-same-generator-2026-07-20.md`.
What the arc was like is for an experience file, kept where the
[formation letter](../../../.agent/skills/checkpoint/references/formation-letter.md) is.

This skill summons the modes
([`metacognition`](../../../.agent/skills/cognition/metacognition/SKILL-CANONICAL.md) retrospective mode +
[`reason`](../../../.agent/skills/cognition/reason/SKILL-CANONICAL.md)) throughout; it optionally summons
[`free-play`](../../../.agent/skills/cognition/free-play/SKILL-CANONICAL.md) over the arc's material, and
routes its proposals per
[PDR-130](../../../.agent/practice-core/decision-records/PDR-130-two-speed-learning.md).

## Use When

- The owner commissions a retrospective on a completed arc.
- A significant arc closes whose cost, length, or shape surprised anyone —
  the trigger is the surprise, not the size.
- An incident resolves and the estate should learn from the trajectory
  (how it unfolded), not only the root cause (what broke).

Not for open arcs (that is metacognition's live job) and not a substitute
for session-handoff's loss scan — this is thread-scoped analysis, not
seat-scoped conservation.

## Workflow

1. **Enter the modes.** Genuinely enter `metacognition` (retrospective
   mode) and `reason` — the whole workflow is these modes wearing a
   structure, and walking the steps without them produces a report-shaped
   object, not a retrospective.
2. **Reconstruct from primary sources, never memory.** Timeline from the
   PR history, commits, comms events, field notes, review threads —
   with instants and SHAs. Counts are derivation-anchored: recompute every
   number from its source at writing time (and state sets as open sets
   with exemplars, not as closed lists — a retrospective is itself a prose
   artefact entering review). Before choosing the reading method for a
   whole-corpus retrospective, find the last run of the same task class in
   the field-notes archives and the corpus-analysis records, and read how it
   went: the way that seems to follow from the prompt's words may be one that
   already failed. Do not read huge, old notes files whole: the owner said of
   such a run (2026-09-02), "you used up the entire context window reading huge, old napkins".
   Read in windows, and write the analysis to a ledger on disk as each window
   is read.
3. **Build the causal stack, ordered by depth.** Technical root, process
   root, meta root — each layer with its evidence, each answering "why was
   the layer above possible?". Stop at the layer where the next "why"
   leaves the estate's control.
4. **Run the counterfactual test.** When could the arc have gone right,
   and how did the cured segment compare
   with the uncured, per unit of work (rounds, faults, time from the record), better or worse? The
   strongest counterfactual is a segment of the same arc that ran under
   the cured process — name it when it exists.
5. **Give honest credit.** What the cost actually bought (evidence,
   doctrine, capabilities) — stated plainly, without letting the credit
   excuse the price.
6. **Propose, with warrant and falsifier, each.** Every proposal names its
   warrant (the worked evidence), its falsifier (what would show it
   wrong), and its PDR-130 lane — operational proposals to the fast lane,
   constitutional-class ones to the slow-lane register with prediction and
   review date.
7. **Optionally, play.** A bounded `free-play` pass over the arc's
   material can surface what the causal analysis is structurally blind to;
   its harvest routes separately under its own contract.
8. **Land the record safe.** The output is a dated report under
   `.agent/reports/agentic-engineering/`, committed, pushed, and on a
   PR — WORK IS NOT SAFE until all three. New understanding later is
   added as an addendum, never a rewrite, and a statement found false
   keeps its words, with a dated correction beside it. New understanding
   can come within the hour, and the record is more valuable for showing
   its own revision.

## Success Test

The retrospective has paid its way only if at least one proposal graduates,
kills, or changes a decision — or the causal stack names a mechanism the
estate did not previously have words for. A retrospective whose proposals
are never routed anywhere is a eulogy, not an instrument. (Falsifier for
the skill: if three consecutive retrospectives produce no routed proposal
and no named mechanism, the skill is ceremony — retire or redesign it.)
