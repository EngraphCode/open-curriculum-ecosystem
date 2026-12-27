# Start right: the commitments made before the first edit

Part of [the `start-right` skill](../SKILL.md). Read this in the cases that step 7 of the reading order names, before the first edit.

A goal that is stated can be finished. In the owner's words (2026-10-02): "you are working on
a bounded task, not open ended, we must always understand the goal so that we
are able to finish". So every seat, the Coordinator included, states the landing
target and the finish condition in its first message, arms processes only for
the gates on that path and stops them at the finish.

Before a lane starts, it carries its completion criterion, its sizing (files,
commits, pushes, hours) and the ratified decision or owner word it serves. One
that lacks any of the three is routed to the Coordinator with the gap named. The
owner asks for this of all work (2026-10-02): "NOTHING should be worked on without clear
completion criteria, sizing, and an unambiguous and provable statement of how it
provides ratified value. Run a fully Cricket suite". The Cricket panel runs on
the seat's plan at seating and after each re-plan (`cricket` §When to call the
panel).

## Per-Session Landing Commitment

State your landing target at session open. See
[PDR-026: Per-Session Landing Commitment](../../../../.agent/practice-core/decision-records/PDR-026-per-session-landing-commitment.md)
for the doctrine; the ritual is:

> Target: `<lane-id or artefact>` — `<specific outcome>`.

A landing is a specific invariant achieved in code — a rule enabled,
a test added, a file authored, a pull request merged, a deployment registered
— not a plan edit, an open pull request or a "lane opened."

If no landing is appropriate:

> No-landing session — reason: `<reason>`.

Bounded exceptions: deep-consolidation, Core-trinity refinement, and
root-cause investigation sessions. Any other no-landing session is
drift.

The deep-consolidation and Core-trinity shapes are owner-named, never
menu items: when offering landing options at session open, list only
lanes that land code or settle an architectural question. Describe
consolidation pressure as state ("field notes over threshold") or, when it
genuinely blocks forward motion, as a blocker — never as an alternative
lane. The owner names those sessions when they want them; root-cause
investigation is incident-driven rather than menu-driven.

## Session Title — `/rename` Suggestion

As soon as the session intent is clear and BEFORE any significant
implementation (no source edits, no scaffolding, no claim opening
beyond pure-reading work), suggest the user run:

> `/rename <session-name> - <intent>`

where `<session-name>` is your PDR-027 display name and `<intent>` is
the cycle, plan, or boundary you have committed to landing.

The suggestion is surfaced **once**, at the moment intent first clears:

- Solo sessions: typically after the Per-Session Landing Commitment
  above is declared.
- Team sessions: after rendezvous resolves and cycle / boundary
  assignment is settled. See
  [`team-bootstrap.md` First Moves, move 6](team-bootstrap.md)
  for the team-shaped invocation point.

Never surface `/rename` in closeout summaries — by then the title
either matches the work (no-op) or no longer matches because the work
shifted (in which case the rename is too late to inform the title's
audience). This section is the standing rule's doctrine home.

## Work Shape and Simple Plan

Before the first non-planning edit, leave a small observable plan
artefact whose size matches the work:

- **Trivial work**: the landing target or no-landing reason is enough.
- **Bounded non-trivial work**: record a simple plan in chat or the
  touched thread record naming goal, scope, validation, and lifecycle
  touch points.
- **Anything larger than one job, or that needs a new yes**: use the `plan` skill, which says
  where the plan goes and when work may start.

This is a work-shape declaration, not a repo plan file for every edit.
It operationalises PDR-026 without turning small fixes into plan theatre.

## Session Priority

This order is for work that nobody gave you. Take work in the order of the planning ontology,
["The order of priority"](../../../../.agent/skills/planning/plan/references/upkeep.md#the-order-of-priority).
`pnpm agent-tools:plans` prints what is ready.

Before new work starts, read the work-in-progress count:
[the work-in-progress limit](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-7-merge-ready.md), the bullet **The work-in-progress limit**.

Research holds a **protected floor** under this ordering (the owner's standing
guidance, 2026-07-25, "with some flex"): speculative research comes
after bugs and features, but practice/meta research — the
improve-how-we-improve loop — keeps a protected minimum share of
attention, because a pure strict ordering starves the meta-level
permanently (there is always another feature) and the estate's
compounding value comes precisely from that loop. The floor is
protection against starvation, never an escape from the ordering:
research never jumps the queue past a live bug or a committed feature —
it just never goes to zero. When every seat has been on bugs/features
for a sustained stretch, deliberately seat or timebox a research slice
rather than letting "one more feature" defer it forever. "Some flex"
means judgment on the boundaries, not suspension of the shape.

## Guiding Questions

Before diving in, pause and ask:

1. **Are we solving the right problem, at the right layer?**
2. **What value are we delivering, through what impact, for which users?**
3. **Could it be simpler without compromising quality?**
4. **What assumptions am I making? Are they valid?**
5. **What is the goal, and what is the full set of surfaces relevantly in scope for
   it — not just what I was pointed at?** Write goal, what is in and what is out with the reason, before
   the first change, and again before you say done:
   - Nothing for a trivial task, one line for a bounded one, the named set for wide work.
   - **In:** every surface, piece of work and reader that the goal covers, found by reading and not from the
     pointer; and everything that observes, guards or serves today: an integration, a sink, an allowlist, a
     check, a permission.
   - **Before you replace or change a configuration,** list what works now and carry each over. Argue anything
     that you leave out, and never leave it out in silence: whoever relied on it may find out only when it is gone.
   - A boundary that the human engineer states holds. What a failed check names is in. Anything else that you
     find is named and left. What the engineer calls fixed becomes a check where a program can hold it.
   - **Never do less than was asked,** narrower, fewer, in part or later, without asking first. A limit on cost is
     real only in the human engineer's own words; a field note or a peer's remark is none.
   - **Done** means that nobody who arrives by any way in meets something stale or wrong. A reviewer asks too
     whether the change answers the right problem at the right layer.
   - **A value that the human engineer set stays as they set it** (a package's licence, name, description or author): leave it and say
     what you noticed. If you are about to write that they can veto it in the summary, you are taking their decision.
     Compare the result with their version, and not with what you meant to do.

These questions are **not** session-open-only: re-ask them at every task/pointer
arrival and before declaring done, not just here.

For analysis-, planning-, or decision-heavy work, [`reason`](../../../../.agent/skills/cognition/reason/SKILL-CANONICAL.md)
structures the thinking outward (the pair to `metacognition`'s inward reflection), and the
[grammar of thinking](../../../../.agent/reference/grammar-of-thinking.md) is the yardstick for complex
rewrites and high-stakes planning.
