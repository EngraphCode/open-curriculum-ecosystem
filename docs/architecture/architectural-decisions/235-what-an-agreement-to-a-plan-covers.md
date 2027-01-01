# ADR-235: What the Human Engineer's Agreement to a Plan Covers

**Status**: Accepted (it records rules that are in force)
**Date**: 2026-12-26
**Related**: [ADR-216](216-plan-node-estate.md) — the older `*.plan.md` nodes, whose ratification it governs;
[ADR-236](236-what-a-job-card-must-hold.md) — the job card;
[PDR-018](../../../.agent/practice-core/decision-records/PDR-018-planning-discipline.md) — planning discipline;
[PDR-145](../../../.agent/practice-core/decision-records/PDR-145-schemas-and-ontologies-are-structured-data.md) — why the rules are data

**Whose points these are**: the human engineer agreed to three. An agreement carries its time (23 December 2026). A
small repair goes straight ahead with no place in a delivery plan, and the Coordinator says what counts as one (24
December 2026). Small maintenance goes ahead without asking them, and is listed (26 December 2026). Everything else here is
the Practice's own.

**Dated note, 2027-01-01**: the human engineer's rules of that day, in
[`planning-and-delivery.md`](../../../.agent/rules/planning-and-delivery.md), ask for more than this decision did. No
work starts, upkeep included, before its plans are decision complete at every level and they have agreed to the
strategic plan. Only active harm overrides this, and a critical security risk counts as active harm: it is ended first,
and whatever is left is planned. Points 1 and 2 say what holds now. The check does not hold it yet: it
still passes work under an agreed delivery plan alone, and some upkeep with no agreement, so a pass is no leave to start.
What is said above and below of small upkeep that goes ahead unasked is how it was decided in December 2026.

## Context

Agents write the plans under `.agent/plans/tiers/` and do the work. The human engineer decides which work is
wanted. So a plan has to show that they agreed, and to which text: a plan can change after the agreement, and
nobody would see that it now says something else.

Asking has a cost too. Work waits for the answer, a repair of something broken included.

## Decision

The rules are in [`rules/agreed.ttl`](../../../.agent/ontologies/planning/rules/agreed.ttl), with their queries
beside them in `queries/rules/`. What they decide, but that points 1 and 2 follow the note above:

1. **Work needs an agreement to the strategic plan above it.** One agreement carries the work below it. An agreement
   to the vision, to an initiative or to a delivery plan alone starts no work.
2. **Some upkeep of a thing in use needs none of its own,** once its strategic plan is agreed: what is left of the
   answer to a critical advisory once the exposure is removed, whatever its size, and a bug fix or maintenance that is
   one work plan or one job card by itself. The plans command lists such upkeep.
   Upkeep of a criterion rests on the agreement to the strategic plan that holds it. Upkeep that is one work plan by
   itself may have an agreement of its own too. A job card can hold none.
3. **The agreement is a time and a mark.** The mark is worked out from what the plan states, not from how its file
   is typed. It covers everything but the `state`, the `requests` and the `paused`. For a delivery plan agreed as
   an outline, it leaves out two fields more, which point 5 names.
4. **A changed text ends the agreement.** Either the old text is put back, or the human engineer agrees to the new
   one. A new agreement has a later time and an `id` of its own, and none moves to another plan.
5. **An outline can be agreed.** A delivery plan that is only `named` may be agreed as it is. Once `main` has that
   agreement, the plan may be written out under it: it may gain its `checkpoints` and its `stages`. All else that
   was seen stays the same, its kind, its summary, its criteria, its waits and the pictures on its page among it.
6. **Some steps ask again, though the text is the same.** To stop an agreed plan, to set it aside, or to make it
   a sketch again, takes a new agreement. So does ending an initiative, or opening a strategic plan again that was
   done. And so does a start: a sketch that becomes `active`, and an `inactive` initiative that does. A yes to
   something that stood idle did not start it. A pause does not: `paused` leaves the `state` as it is, so the plan
   counts as before, and it says only that no work is done under it for now.
7. **The check refuses, and work stops.** It refuses started work with no agreement, finished work too, a text that
   does not fit its mark, and an agreement that was removed, altered or moved.

## What it was chosen over

- **An agreed initiative as enough.** A strategic plan is a bet on how to bring a change about. To agree that the
  change is wanted is not to agree to the bet, and an agent could read "ready" on work that nobody had agreed.
- **An agreement for all upkeep.** Small repairs then waited for a person while something was broken. The price of
  the choice is that new work may pass as upkeep. The list is there so that the Coordinator and the reviewer look.
- **The kind of work as the plan gives it now.** A job of a plan that nobody agreed to could be renamed a bug fix,
  and started. So the check also asks what `main` has the work as.
- **No question about finished work.** Work could then be done with no agreement, and pass once it had ended.
- **A mark of the file.** Each change of layout would end an agreement, though the plan said the same.
- **A mark of the words without their fields.** A sentence could then move from what ends the work to what
  completes it, and the agreement would stand.
- **A mark with whole web addresses.** When the ontology moved, every agreement ended, though no plan had changed.
- **A mark with the typed word alone.** A word could be given to another term, and a plan would mean something
  else under the same agreement. So a term is in the mark by its typed word and by its own name.
- **The state in the mark.** Whether a step needs a new agreement is a question about that step. It is held as data
  for each step, so one line changes the answer.
- **The requests in the mark.** A request that the plan already answers may be found later, and to add it changes
  nothing that was agreed.
- **The pause in the mark.** To pause an agreed plan would then end the agreement, though its text is the one agreed
  to, and so would going on again.
- **Every plan written out before it is agreed.** Only the next delivery plan is written in full, so that a bet
  that fails has little built on it.

## Consequences

- A renamed field, listed value or heading ends the agreement to every plan that has it, but for what the agreement
  leaves out. The human engineer is asked again, so a rename is weighed against that.
- The ontology can move to another address, and every agreement stands.
- A changed definition of a term is not in the mark. Whoever reviews a change to the ontology looks for what it does
  to agreed plans.
- Upkeep names a thing in use by its `id`, so a change to that thing's own file is not in the mark. Whoever reviews
  such a change looks at the agreed upkeep that names the thing.
- The `checkpoints` and the `stages` that are written out under an agreed outline are not compared with the agreement,
  so a reader has to look at them.
- The check sees a time and a mark. It cannot see who gave the agreement, or whether they saw this text. A reader
  compares it with the record of their words.
- The check cannot tell a repair from new work that is called one from the start. The Coordinator says which it is,
  before the work begins, and not the agent that does it.
- To change one of these rules, follow
  [changing the framework](../../../.agent/skills/planning/plan/references/changing-the-framework.md). When upkeep
  needs an agreement is explained in
  [the page on upkeep](../../../.agent/skills/planning/plan/references/upkeep.md#when-it-needs-a-yes).
