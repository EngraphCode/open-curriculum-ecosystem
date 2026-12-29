# ADR-235: What the Human Engineer's Agreement to a Plan Covers

**Status**: Accepted (it records rules that are in force)
**Date**: 2026-12-26
**Related**: [ADR-216](216-plan-node-estate.md) — the older `*.plan.md` nodes, whose ratification it governs;
[ADR-236](236-what-a-job-card-must-hold.md) — the job card;
[PDR-018](../../../.agent/practice-core/decision-records/PDR-018-planning-discipline.md) — planning discipline;
[PDR-145](../../../.agent/practice-core/decision-records/PDR-145-schemas-and-ontologies-are-structured-data.md) — why the rules are data

**Whose points these are**: the human engineer agreed to four. An agreement carries its time (23 December 2026). A
small repair goes ahead without asking them, and the Coordinator says what counts as one (24 December 2026). Small maintenance goes ahead without asking them, and is listed (26 December 2026). Upkeep is ordinary work and takes
a place, with one extra place at most, for upkeep alone (27 December 2026). Everything else here is the Practice's own.

**Changed on 2026-12-28**, after the human engineer said on 27 December that upkeep is ordinary work:

- Upkeep takes one of the live places. One extra place exists, for a time, where no other work can make room.
- The upkeep that has the extra place takes the first ordinary one that is free. An item too small for a delivery plan, and
  an older node, may have the extra place too. Both are the Practice's own reading.
- An older `*.plan.md` node for small upkeep of a thing in use needs no ratification, since the human engineer is not asked
  for such upkeep. That it holds for a node, and that the repair does not wait where the plan it
  would serve is missing, are the Practice's own reading. To the rule in ADR-216 it is an exception.
- The `extra_place` field is not in the mark of an agreement (point 3). This is the Practice's own.
- The answer to a critical advisory that is the size of a delivery plan needs an agreement (point 2). Until then it
  went ahead at any size. This stricter rule is the Practice's own too.

## Context

Agents write the plans under `.agent/plans/tiers/` and do the work. The human engineer decides which work is
wanted. So a plan has to show that they agreed, and to which text: a plan can change after the agreement, and
nobody would see that it now says something else.

Asking has a cost too. Work waits for the answer, a repair of something broken included.

## Decision

The rules are in [`rules/agreed.ttl`](../../../.agent/ontologies/planning/rules/agreed.ttl), with their queries
beside them in `queries/rules/`. What they decide:

1. **Work needs an agreement to its delivery plan, or to the strategic plan above it.** One agreement carries the
   work below it. An agreement to the vision or to an initiative starts no work.
2. **Small upkeep of a thing in use needs none:** a bug fix, maintenance or the answer to a critical advisory that is
   one work plan or one job card by itself. The plans command lists what goes ahead so. Upkeep the size of a delivery
   plan needs an agreement like any other, the answer to a critical advisory too. Harm to people that is happening now
   is ended first, before any plan.
   Upkeep of a criterion rests on the agreement to the strategic plan that holds it. Upkeep that is one work plan by
   itself may have an agreement of its own instead. A job card can hold none.
3. **The agreement is a time and a mark.** The mark is worked out from what the plan states, not from how its file
   is typed. It covers everything but the `state`, the `requests` and the `extra_place`. For a delivery plan agreed as an outline,
   it leaves out two fields more, which point 5 names.
4. **A changed text ends the agreement.** Either the old text is put back, or the human engineer agrees to the new
   one. A new agreement has a later time and an `id` of its own, and none moves to another plan.
5. **An outline can be agreed.** A delivery plan that is only `named` may be agreed as it is. Once `main` has that
   agreement, the plan may be written out under it: it may gain its `checkpoints` and its `stages`. All else that
   was seen stays the same, its kind, its summary, its criteria, its waits and the pictures on its page among it.
6. **Some steps ask again, though the text is the same.** To stop an agreed plan, to set it aside, or to make it
   a sketch again, takes a new agreement. So does ending an initiative, or opening a strategic plan again that was
   done. And so does a start: a sketch that becomes `active`, and an `inactive` initiative that does. A yes to
   something that stood idle did not start it.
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
- **The extra place of upkeep in the mark.** It says where a plan runs for a time, and not what the plan promises. The
  rules give it once their conditions hold, so to ask anew each time would add a question and protect nothing. Any other
  change to the same plan still ends the agreement.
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
