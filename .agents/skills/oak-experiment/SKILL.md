---
name: oak-experiment
description: Decide whether an experiment is worth running, and design it on one page before anything runs. Use before any trial, pilot, probe, comparison or rerun of prompts, reviewers, models or procedures. Not for multi-stage inquiries (structured-inquiry).
---

<!-- Generated from `.agent/skills/cognition/experiment/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Experiment

## Applicability

- **Use when**: you are about to send the same work through more than one
  prompt, reviewer, model or procedure, apply a procedure to several cases
  to judge the procedure, or repeat a run of either kind, whatever the run
  is called (a trial, pilot, probe, replay, sample, comparison).
- **Not for**: checking that a tool runs; trying one case while building or
  debugging; using an agreed method as agreed.
- **Right looks like**: a decision not to run, with the reason in a line;
  or one page, signed off, then one small run and a plain result.
- **Wrong looks like**: a run designed while it runs; arms that differ in
  more than one way; a measure that gives every arm the same score; a
  bigger rerun after an unclear result; a filled page nobody judged.

## Goal

An experiment runs only when its answer will change a decision, can be
seen with the cases to hand, and is worth what it costs. Each of those is
a judgement. The page below makes them visible; it does not make them.

## Workflow

1. **Ask whether to run one at all.** Name the decision and what you
   would do on each outcome. If every outcome leads to the same action,
   stop. If the answer can be read, asked of the human engineer, or reasoned from
   how the thing works, do that. Only "does changing X change Y, by
   enough to matter" is a question for an experiment.
2. **Write the design.** One page, where the decision's work is recorded,
   before anything runs:

   ```text
   Decision:    the decision, and the action each outcome leads to
   Question:    does changing <one thing> change <measure> by at least
                <the smallest difference that would change the decision>?
   Arms:        the one thing varied, its levels, and why the decision
                turns on it; everything else the same in every arm
   Cases:       which cases, how many, and why they are fair ones (none
                was used to build the design); every case goes through
                every arm
   Measure:     how a case is scored, and the evidence that the score
                separates good from bad on cases already known
   Size:        the working that shows this many cases can show that
                difference
   Analysis:    the one comparison; which result means which action; what
                counts as no answer
   Spend:       the cost in tokens and money, and the ceiling
   Verdict:     yours: run or do not run, and the weakest field above
   Signed:      by whom, as step 4 says, and when
   ```

3. **Judge the design.** Answer each in a sentence, on the page:
   - Would someone who doubted the result accept this measure? A score
     that is all or nothing, or the same for every known case, cannot
     separate the arms. Scoring outputs that already exist, from cases
     kept out of the test, is how to find out, and is not the run.
   - Can these cases show this difference? The count that matters is
     cases, not agent runs: repeats of one case show the model's noise.
     For two arms scored pass or fail near 50%, about 58 cases an arm
     show a 25-point difference, 93 a 20-point one and 388 a 10-point
     one (two-sided 5%, 80% power). Where every case goes through every
     arm, only the cases on which the arms disagree count, and fewer
     than six of those, even all one way, show nothing. If the cases do
     not exist, do not run: decide by judgement and say so.
   - Is the answer worth the spend, against what the same spend would
     build?
   - Is this the smallest run that answers the question?
4. **Have the page signed** before anything runs, a pilot included, and
   again after any change to the design.
   - The Coordinator who holds the work signs it. Where a Lead
     Coordinator runs, the Lead signs a trial that is not small.
   - Whoever signs did not design the trial, or has first had somebody
     who did not design it answer step 3 on the page.
   - The human engineer signs it when its cost reaches the project's own
     limit for asking. Whatever it costs, they sign it when it touches
     something live, weakens a protection, sets direction, or is
     anything else that `start-right` has you ask them about first.
     Where the trial can run without touching anything live, change the
     design so that it does, and have it signed again, before you ask.
   - The project's own limits say what is small, and what cost goes to
     the human engineer. Look in your brief and the project's
     instructions, then ask your Coordinator. Where they give no limit
     for asking, the human engineer signs. Where they do not say what is
     small, no trial is.
   - In a session that has no Coordinator, the session signs a small
     trial, and the human engineer any other.
5. **Run once, as designed.** Report the one comparison first, with the
   spend, and tell the human engineer both: they hear of every trial with
   its result. Then stop, whatever the result. No answer is a result: do not
   rerun bigger, add arms or change the measure. Read the outputs, and
   report what you see as observation, never as a result. A further
   experiment is a new page.

## Done When

- The decision not to run is stated with its reason; or
- the signed page, the result of its one comparison and the spend are
  reported, to the human engineer too, and nothing further has run.

## Failure Handling

A field you cannot fill is a finding: say which, and do not run. A run
that reaches its ceiling stops and is reported as incomplete.

## Related

- `.agent/skills/cognition/structured-inquiry/SKILL-CANONICAL.md`: its
  design-experiment stage, for a study that needs randomisation,
  sequential looks or ethics review.
