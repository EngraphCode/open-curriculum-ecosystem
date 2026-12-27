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
  or one page, reviewed and signed, then one small run and a plain
  result.
- **Wrong looks like**: a run designed while it runs; arms that differ in
  more than one way; a measure that gives every arm the same score; a
  bigger rerun after an unclear result; a page that only its
  designer judged, or that somebody signed who may not.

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
   Worth:       what somebody will be able to do with the answer that
                they cannot do now
   Ceiling:     where the run stops by itself: the sum that was set for it,
                or else a time or a number of runs. Say on which side of
                the project's limit for asking it lies (step 4)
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
   - Is the answer worth having, against what the same effort would
     build?
   - Is this the smallest run that answers the question?
4. **Have the page reviewed, then signed,** before anything runs, a pilot
   included, and both again after any change to the design.
   - A trial that can run without touching anything live is first changed
     so that it does. Then somebody who did not design it answers step 3
     on the page.
   - Below the project's own limit for asking, everything counted, the
     Coordinator who holds the work signs, or the session where there is
     none. Your brief or the project's instructions give the limit.
   - The human engineer signs at that limit and over, and where none is
     written. Whatever it costs, they sign what touches something live,
     weakens a protection, sets direction, or is anything else that
     `start-right` has you ask them first. A general yes to try something
     is not a signature on a design that they have not seen.
   - Never split work to stay below the limit. An experiment that comes
     to reach it stops, and goes to them.
5. **Run once, as designed.** Report the one comparison first, to the
   human engineer too: they hear of every trial with its result. Then
   stop, whatever the result. No answer is a result: do not rerun bigger,
   add arms or change the measure. A further experiment is a new page.
   - Read the outputs, and report what you see as observation, never as a
     result.
   - Read each thing that was missed, and not only how many: two arms with
     one score can miss different things, and one of those may be the
     thing that matters.
   - When somebody whom we instructed goes wrong, look first at what we
     told them.

## Done When

- The decision not to run is stated with its reason; or
- the reviewed and signed page and the result of its one comparison are
  reported, to the human engineer too, and nothing further has run.

## Failure Handling

A field you cannot fill is a finding: say which, and do not run. A run
that reaches its ceiling stops and is reported as incomplete.

## Related

- `.agent/skills/cognition/structured-inquiry/SKILL-CANONICAL.md`: its
  design-experiment stage, for a study that needs randomisation,
  sequential looks or ethics review.
