---
classification: core
description: Before any experiment, trial, probe, comparison or repeat run of agent work — first ask whether an experiment is the right tool; if it is, fill in the design (decision, one factor, the unit, a measure shown to discriminate, a power calculation, the fixed analysis, the smallest size, the spend) before anything runs, and run nothing until the owner has signed it off. Any result ends the experiment; an inconclusive one is never rerun bigger.
---

# Experiments are designed before they run

## What counts

An experiment is any run that does one of these, whatever it is called (a
trial, probe, pilot, replay, calibration, comparison, sample or real use):

- sends the same work through more than one variant (of a prompt, reviewer,
  model, procedure, design or setting);
- applies a procedure to several cases in order to judge the procedure;
- repeats an earlier such run.

A run whose results are reported, cited or used in a decision is an
experiment, whatever it was meant for when it ran. These are not: checking
that a tool runs, on one case and one arm, without reading its output for
what it says; trying one case by hand while building or debugging, with no
comparison reported; and using an agreed method as agreed. A pilot is part
of the experiment it serves and is signed off with it. Changing a method
because of what its outputs showed is an experiment.

## First: is an experiment the right tool?

Run none when the answer can be had another way. In order:

1. **Name the decision** the answer changes, and what you would do on each
   outcome. If every outcome leads to the same action, stop.
2. **Read or ask.** What the owner wants is in the owner's records or with
   the owner. What the records, the code or the literature say is read.
3. **Reason** from the mechanism, or check by program. One worked case may
   show how a thing works; it never compares arms.

Only a question of the form "does changing X change Y, by enough to matter"
that none of these answers goes to an experiment. A judgement made in place
of one is reported in one line, and a decision that is the owner's stays the
owner's.

## The design

Fill in this block before anything runs, in the pull request or issue the
decision belongs to. Every field holds a number or a named thing; a field
that says "TBD", "a few" or "reasonable" is missing, and a design with a
missing field does not run.

```text
Decision:        the decision, and the action each outcome leads to
Question:        does changing <factor> change <measure> by at least <effect>?
Factor:          the one thing varied, and its levels
Held fixed:      inputs, model and version, effort, instructions, stance, order
Unit and cases:  what one observation is; which cases, named; none seen before
Measure:         how each unit is scored; the known cases it was tried on
Power:           smallest effect that matters; variance or base rate and its
                 source; alpha and power, or interval width; units needed
Analysis:        the one primary comparison, the test or interval, exclusions,
                 and which result means which action, or inconclusive
Spend:           cost per unit, times units, in tokens and money; the ceiling
Signed off:      by the owner, before anything ran
```

What each field requires:

1. **One factor.** Only the factor differs between arms. Pin the model
   version and settings, and interleave or randomise the order in which arms
   run. Any second difference is a confound: remove it or redesign.
2. **The unit is usually the case** (one input), not the agent run. Run
   every case through every arm and analyse the difference within each case.
   Repeated runs of one case are fixed in number beforehand and collapsed to
   one value per case; they never add to the count of units. Cases used to
   build the design, or seen by an earlier experiment on the same decision,
   are not used.
3. **A measure shown to discriminate.** Score cases whose answer is already
   known, positive and negative, named in the design before any measure is
   tried, and list every measure tried. Use outputs that already exist; if
   none do, this check is the first stage of the design, signed off and run
   on its own. A measure that comes out all or nothing, or at its ceiling or
   floor, on the known cases cannot tell the arms apart. Where a model
   scores outputs, it cannot see which arm an output came from, and its
   agreement with the known answers is shown.
4. **Power.** With no data on a pass or fail measure, assume a rate of 0.5.
   Work the number of paired cases needed and show the working (the method
   is in the structured-inquiry skill's
   [`power-precision.md`](../skills/cognition/structured-inquiry/references/design-experiment/power-precision.md);
   nothing else in that skill is required). Tens of cases detect only large
   differences. Where no effect size is meaningful, the interval width the
decision needs takes its place. If the cases needed do not exist or cannot be afforded, do
   not run: that is the expected outcome for a small effect, not a failure.
5. **The analysis, fixed.** One primary measure and one primary comparison;
   any other is labelled exploratory and decides nothing, nor justifies a
   further experiment. Read the result as an interval against the smallest
   effect that matters: an interval crossing that effect is inconclusive.
   "No difference" needs an equivalence margin set here. No look at results
   before the run ends.
6. **The smallest size.** The fewest arms and cases the power calculation
   allows; every unit above that is justified in the block.
7. **The spend.** The owner signs off the spend with the design. The ceiling
   is enforced in the script, or the run is watched and stopped by hand.
   Designs that serve one decision are signed off together, with one ceiling.
   An experiment run as a fleet also meets
   [`fleet-design-review-before-expensive-fleets.md`](fleet-design-review-before-expensive-fleets.md),
   and its ceiling is that rule's enforced budget.
8. **Sign-off.** Post the block to the owner as one question and carry on
   with work that does not depend on it. Silence is not sign-off. A change
   after sign-off is signed off again.

## After the run

- Run once, as designed. Analyse as fixed. Report the primary result first,
  with the spend. A run stopped at the ceiling is reported as incomplete and
  is not analysed as if complete.
- **Any result ends the experiment.** Apply the decision rule and report.
  On an inconclusive result, stop: do not rerun bigger, add arms, change the
  measure or search the data for a result. A further experiment is a new
  design, signed off on its own, that says why the first was not designed
  that way.

## Why

On 2026-12-20 a comparison of review designs ran 192 readers over eight
cases without a design of this kind: the stance, the thing in play, was
never varied; the main measure was all or nothing in seven of the eight
cases; no power was calculated; further runs followed. The owner
(2026-12-21): "Experiments are designed, experimental power is calculated,
experimental design and analysis are rigorous and designed in advance of the
experiment running", and "Bringing designs to me first is not a solution,
rigour, requirements, judgements, rules and guidance are needed. I will
accept sign off". So the seat designs to this rule itself, and the owner
signs off each design before it runs.

## Prediction

With this rule loaded, no experiment runs without a filled, signed-off
block. A run that does, or a second run after an inconclusive result, shows
the rule is not working, and is filed against it.
