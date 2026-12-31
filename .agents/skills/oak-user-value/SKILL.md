---
name: oak-user-value
description: "State, implement and assess what a service, product, API or component is useful for: who uses it, to do what, under which conditions, on what evidence. Use when stories or criteria leave usefulness unclear. Not for obligations (specification)."
---

<!-- Generated from `.agent/skills/planning/user-value/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# User Value

## Applicability

- **Use when**: it is not settled who a service, product, tool, API or component is useful to, or for what; or a backlog, stories, journeys or research leave that unclear.
- **Not for**: whether to do the work at all (`worth-doing`); building what is already settled; what a thing must do or can promise (`specification`); the order of the work (`plan`); the design of research or an experiment (`structured-inquiry`).
- **Right looks like**: a named user, a bounded use, and evidence that fits the claim.
- **Wrong looks like**: features renamed as needs; correct parts taken as proof of benefit; papers that change no decision.

## Goal

Say what the thing is good for: **who uses it, to do what, under which conditions, with what costs and limits, and how you know.** The user is a person or a system. Do only what changes a decision, a test or somebody's duty. Steps 1 to 3 answer what a piece of work is good for: if `plan` sent you, take that answer back, with what is only assumed and the one observation that would settle it. Step 4 is for stories and backlogs.

## Workflow

### 1. Sort what you have

Read the sources themselves. Keep what speaks against it; one source repeated is one source. Mark each statement as one or more of these:

- what the owner wants or requires;
- a need that evidence shows, and for whom;
- a need that is only stated or assumed;
- a proposed answer, such as a feature;
- something observed: a delivery, an experience or an effect.

**A stated need is not a proven one,** however polished the backlog or firm the owner's wish. An offer that nobody asked for may still be worth trying: call it a proposal. Never invent research, quotes, feelings or numbers.

Then ask what is missing: order, evidence, agreement on what is of value, or a better answer. A tidier backlog mends only the first.

### 2. Name the use

- **Write each need as the user's goal and reason,** with no solution in it. Give its source, and what would change it. An organisation's target is not a person's need.
- **Where a system is the user, name that system** and what it relies on. Make up no person for it. A use further on that nobody knows stays unknown.
- **Name who provides and supports it, who cannot get in, who stops without success, and who bears the costs and harms.** Keep conflicts in sight: no single score settles them.
- **Say what the provider controls,** and what it can only influence.
- **Map a journey only where a person's experience over time matters.** Mark each stage observed or proposed. Keep routes apart that really differ. A dependency on the map is no permission to change it.

### 3. Keep the claims apart

These are six claims, and none proves the next: it passes its tests; the service works; people can use it; a person got what they came for; an outcome was measured; the cause is proven. Popularity, activity counts and price do not show that anybody got what they came for. Say which you have evidence for and which not, up to the last one that anybody hopes for. Say why the use could lead to the outcome, what else could explain it, and what would disprove it.

**Check where the parts meet.** Correct parts can still fail together. Can the user really use what the part guarantees, and do what the part asks in return? Call each link by what it claims: realises, enables, relies on, is evidence for, or may contribute to.

**A check proves no more than it touched.** A simulated partner proves nothing about the real one, and one good answer from a model does not show that it is reliable. Only real people show whether people understand. Invent no sample size or threshold.

### 4. Shape the work

- **Account for every old item, by its old name:** kept, refined, split (into which, and what neither covers), merged or dropped, and why. Keep its exceptions.
- **Cut by a useful result that somebody can observe,** and not by technical layer. Enabling work names its own consumer and guarantee.
- **Fill in a card for each piece,** in the project's own words for its states:

```text
ID and state (candidate, ready, built, accepted):
Who, and in what situation:
The change, and what it is for:
Needs or purposes it serves:
Evidence, and what is unknown:
What will be true when it is accepted, and how that is checked; once checked, what was found:
What happens when it fails:
Depends on, and whose permission:
Open questions; next action:
```

- **It is ready only when** the user, scope, owner, permission, dependencies and check are settled. A well-written card is not a ready one.

Needs and stories here adapt the GOV.UK service manual, on [user needs](https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs) and on [user stories](https://www.gov.uk/service-manual/agile-delivery/writing-user-stories), and take in systems as users.

## Done When

- Each important need has an answer or a named gap, and each piece of work has a reason.
- You have asked: could this pass while the user still fails? Could the need be met another way, or without software?
- You have given the answer, its evidence, its gaps and what would reopen it. A review of your own work is called that.
- What is open stays open: start no building and no research. Ready pieces go to `plan`, an idea with no shape yet to `concept-exploration`, and disputed aims or evidence, or the design of a study, to `structured-inquiry`.
