# ADR-236: What a Job Card Must Hold

**Status**: Accepted (it records rules that are in force)
**Date**: 2026-12-26
**Related**: [ADR-235](235-what-an-agreement-to-a-plan-covers.md) — the agreement that work under a plan needs;
[PDR-144](../../../.agent/practice-core/decision-records/PDR-144-the-practices-roles-are-defined-in-one-place.md) — the roles, the Runner among them;
[PDR-145](../../../.agent/practice-core/decision-records/PDR-145-schemas-and-ontologies-are-structured-data.md) — why the rules are data

**Whose points these are**: the human engineer set these on 19 December 2026. A card is short and strictly defined, and
leaves the small model no decision. A card that proves inadequate is replaced and not corrected. Whoever called it
assesses the result. They agreed that day that what a script can do well is a script, and that a card may leave open
what is to be recognised, and never a choice. On 26 December 2026 they set that cards are narrow, bounded and strictly defined.
The five points below, in the form they have, and the five questions are the Practice's own.

## Context

A job card is a small piece of a job, carried out by a small model. That model, the Runner, has nothing but the card.
It is told never to interpret it, and to stop where the card leaves something open.

The first form of the card left much open. A card could ask two questions, set no limit, or leave its proof to
somebody's eye. It could name a script and not the line that runs it, speak of a file that it did not name, or change
one that no proof looked at. The check passed such cards. Each gap is a choice, and two runs can make it differently,
so nobody can rely on the result.

## Decision

A card leaves the Runner one thing to judge, and says all the rest. The rules are in
[`shapes/job-card.ttl`](../../../.agent/ontologies/planning/shapes/job-card.ttl),
[`shapes/parts.ttl`](../../../.agent/ontologies/planning/shapes/parts.ttl),
[`rules/paths.ttl`](../../../.agent/ontologies/planning/rules/paths.ttl) and
[`rules/writes.ttl`](../../../.agent/ontologies/planning/rules/writes.ttl). What they decide:

1. **One question.** Exactly one step asks for something to be recognised.
2. **An upper limit.** That step says how many things it goes through at most. The author counts them first. Where
   there are more, the Runner stops before it judges one.
3. **Whole commands.** A step with a script, and every proof, gives the line as it is typed at the root of the card's
   repository.
4. **Every file named.** The card names each file that it changes, or says that it changes none, and names each path
   that a step or a command speaks of.
5. **Proofs that a program gives.** Each is a test, a lint or another tool. Together their commands name every file
   that the card changes, or a folder that holds it.

**Five questions are left to a reader,** who did not write the card and answers them before its first run. They stand
in [the plan skill's page on special cases](../../../.agent/skills/planning/plan/references/special-cases.md). In
short: is it one question, would two runners mark a border case alike, does a proof look at what was made, is the
form of the result exact, and does each command keep to the files that the card names?

**No program can answer them, because it sees the form of a card and not its meaning.** It counts the steps that
recognise something, and cannot tell that the words of one hold two questions. It has no border case to try. It finds
the path of a file in the command of a proof, and cannot tell whether that command reads the file. It cannot say what
a variable, a pattern or a word in quotes will stand for when the command runs.

## What it was chosen over

- **A card with nothing to recognise.** That is a script, so the script is written.
- **A card with two things to recognise.** It is two cards. A small model that is asked two things at once is
  expected to bring back a result that nobody can rely on.
- **No limit.** A card that does not say how much is gone through is expected to bring back a result of the same kind.
- **A proof that somebody looks.** To look and to judge is already the one step that recognises something, and
  whoever called the card looks at the result. A criterion that needs an eye belongs in the work plan.
- **The name of a script alone.** The Runner had to work out the line to run.
- **A path left unnamed.** The Runner would meet a file that the card had not told it of, or change one that no proof
  looked at.
- **A Runner that fills the gaps.** Two runs could fill them differently. So a gap is a fault of the card: the Runner
  stops, and a better card takes its place.
- **The check alone, with no reader.** It passes a card that would fail the five questions.

## Consequences

- A card takes longer to write. Its author counts the things, types each command and names each file.
- A card that passes the check is not yet fit to run. The five answers come first.
- The check reads some words of a command as paths that are none, such as `origin/main`. Its message gives the cure,
  which is quotes, or no backticks in a step.
- The check does not see a file that a command writes to if the card names it only as something to read. The fifth
  question asks for that.
- The evidence is thin. Two small models each carried out one card of 40 things in this form, once, and gave the same
  result, which matched a key written before. That compares no models. The run is not kept in this
  repository. A first look at four of the five questions, with a model, showed no gain from them
  ([cases 86 and 87](../../../.agent/skills/planning/plan/evals/README.md#cases-86-and-87-is-a-card-that-passes-the-check-fit-to-run)).
- Which model runs which card is not decided here.
- What the Runner does with a card is in
  [its template](../../../.agent/sub-agents/templates/runner.md). To change one of these rules, follow
  [changing the framework](../../../.agent/skills/planning/plan/references/changing-the-framework.md).
