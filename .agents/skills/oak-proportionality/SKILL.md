---
name: oak-proportionality
description: "Size the work and the instrument before shaping either: too big, too small, wrong weight, wrong level. Use before the decision lenses, when a loop with no gate stalls, when adjacent findings are absorbed not homed, or a decision is routed wrongly."
---

<!-- Generated from `.agent/skills/cognition/proportionality/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Proportionality

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Size the work and the instrument before shaping either. A pre-decision gate, sibling to concept-exploration, asking whether this is the right SIZE of question and the right LEVEL to answer it — four findings (too big, too small, wrong instrument weight, wrong level) under a non-override clause that keeps it from becoming an expediency door. Use before the decision lenses; when a loop's own checkpoint calls it, or a loop whose domain has no instrument stops converging; when adjacent findings are being absorbed rather than homed; or when a decision is about to route to the wrong seat.

**Governance**: the pre-decision sizing gate that runs alongside
[`concept-exploration`](../../../.agent/skills/cognition/concept-exploration/SKILL-CANONICAL.md) and ahead of the
[`principles.md` decision lenses](../../../.agent/directives/principles.md#decision-lenses--order-of-resolution).
Concept exploration asks *"is this the right question?"*; this asks *"is this the right
SIZE of question, and the right LEVEL to answer it?"* It carries the general form of a
principle several surfaces already operationalise in their own domains — most
completely [PDR-132](../../../.agent/practice-core/decision-records/PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md),
whose owner framing is this skill's thesis: *the shaping principle must reach work at
planning time, because at PR time "that is too late to plan work"*.

## Why it is not a sixth lens

The five lenses resolve **shape** — first that decisively resolves governs. Test every
position for a sixth:

- **Position 1** pre-empts architectural excellence — the door lens 1 categorically closes.
- **Position 2** pre-empts strictness, becoming *"strictness is disproportionate here"* — the
  escape hatch [`no-escape-hatches`](../../../.agent/directives/principles.md#strict-and-complete) bans.
- **Position 3 or later** never fires: lenses 1–2 almost always resolve a shape question
  first.

Every position fails, which by the estate's own directive means the either/or is a false
frame. The lenses answer *what shape*; proportionality answers *what size — of the thing,
and of the effort deciding it*. Those are orthogonal axes, and sequencing incommensurable
lenses is a category error. So it runs **before** them, on the question, not on the answer.

## The gate

Ask the three questions in order. Each has a symmetric answer set — a gate that only ever
shrinks things is expediency with better manners.

| Axis | Question | Findings |
|---|---|---|
| **Scope** | Is this one thing, or several wearing one name? | **Too big** → narrow; home the remainder as pointers with named carriers — including expansion BY REVIEW: a finding whose remedy would exceed the declared scope is a scope finding whatever the truth of its observation; [`pr-lifecycle` Phase 4](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-4-triage.md) handles it. **Too small** → widen; the real work is larger than the ask implies |
| **Instrument** | Is the tool matched to the question? | **Too heavy** → re-tier (an inline check over a fleet; a cheaper model tier; a probe over a plan). **Too light** → escalate the instrument; a cheap check on an irreversible call is false economy |
| **Level** | Whose decision is this? | **Wrong level** → route it: to your Coordinator, who takes to the owner what is the owner's (to the owner yourself where you have no Coordinator), or resolve at the seat. A decision already covered by standing word is not an escalation |

When you plan to finish something, make the step that delivers the value the first todo, and let
the measuring serve it. Instruments placed before the first value step (a survey, a ledger, a
records pass) are meta-work: the instrument axis reads them as too heavy for the question.

### Step back and be sensible

The owner's own phrasing of the instrument axis is "please remember: step back and be sensible."
Checking can grow heavier than the thing it checks, and what was asked for then gets less care
than the apparatus around it. Standing mandates and effort flags license scale; they never
require it.

Before you dispatch any fleet, cron, paired check or formal record, name the cheapest instrument
that would settle the question:

- a deterministic result, such as a script's output, needs a spot-check, not a verification fleet;
- a divergent conscience check needs a one-line note, not an adjudication;
- a status update needs the few sentences the reader will act on.

Use that instrument unless the stakes, a legal, destructive or owner-facing gate, genuinely
warrant redundancy.

### Stop when the ask is met

**Read what was asked again before each new step of inquiry, and stop when it is met.** "Update
the dependencies" ends when the dependencies are updated. Work outgrows its ask by steps that are
each easy to defend: an update shows an advisory, the advisory raises a question of exposure, and
the question leads to tracing imports and checking deployments. That a find is interesting, or
that the next step is defensible, is no order to go on.

- **Take the product's own threat model for security work.** The curriculum MCP server, for
  example, puts free educational material in the hands of teachers. Settled architecture, with what
  tests leave open on purpose, is no finding.
- **Name an alarming find outside the request in one sentence and send it to its home.** Open no
  lane and probe no deployed environment. If it does harm now (a leaked key), tell your
  Coordinator or the owner at once.
- **Leave out hardening that nobody asked for, and work already set aside for later.** Its mends
  tend to bring new defects, in code the ask never needed.
- **Near a landing, edit a record only if the next agent would act differently for it.** A wrong
  fact earns the edit; a pointer or a heading's date does not.

### Before you take a question to the owner

Test whose question it is; the owner's attention is for what only they can decide. Two kinds feel
like the owner's and are not:

- **One that their standing word already answers.** Look for that word first, and act on it.
- **One about your own reliability, raised by a run of faulty mends.** The run is an observation
  about the work: its scope, its instrument, or a cause the faults share. Look there, and change
  the work. Do not climb from what you observed to a verdict on who you are.

### The non-override clause

Proportionality bounds **scope, instrument weight, and attention cost**. It never bounds
**correctness, strictness, or architectural quality**.

*"This is smaller than I was treating it as"* is a valid finding. *"This is small enough
to do badly"* is the expediency
[§Architectural Excellence](../../../.agent/directives/principles.md#architectural-excellence-over-expediency)
categorically excludes, wearing this gate as a disguise. The word *proportionate* is
exactly what a rush impulse reaches for, so the clause is absolute in the same register as
the doctrine it protects: a proportionality finding may change what is built and how much
review it earns; it may never change whether the built thing is correct.

## Why lens 1 needs it

[§Architectural Excellence](../../../.agent/directives/principles.md#architectural-excellence-over-expediency)
is absolute by design, and absoluteness has a known failure mode: it supplies no stopping
condition. Unchecked, it produces rabbit-holing, generic-ideal drift, and craft-as-value —
each step locally excellent, the aggregate a global pessimisation.

The counterweights today are domain-local and complete within their domains (below).
Proportionality is their general form, which is what makes lens 1 safe to apply absolutely:
excellence still decides the shape; proportionality decides how much shape is in scope.

## Domain instances — cite these, never restate them

This skill is the general principle. Each surface below owns the operational detail for its
domain and is the single source of truth there. A restatement here would be the DRY
violation [§Documentation Is Infrastructure](../../../.agent/directives/principles.md#documentation-is-infrastructure)
names as a real defect.

- **Review loops** —
  [`pr-lifecycle`'s review-round state machine](../../../.agent/skills/change-custody/pr-lifecycle/references/review-round-state-machine.md)
  item 2 owns convergence: the tally store, the mechanical step-back predicate, the epoch
  reset, and the generator-recurrence classification. It is the fully-worked instrument;
  build the tally from the first round, or the trigger cannot fire. Response-side economics —
  what answering a finding costs and when it is paid — are owned by
  [PDR-140](../../../.agent/practice-core/decision-records/PDR-140-review-response-pricing.md)
  (feedback defaults to triage; cures batch into declared settlement pushes), whose intake
  contract binds at PR-open exactly as PDR-132's budgets bind at authoring. The in-loop
  re-pricing checkpoint — the review cost gate's `warn` and the three answers it admits,
  where the estate carries that gate (OCE's `agent-tools review-cost`) — is
  `pr-lifecycle`'s (the same item 2), as PDR-140 clause 8 requires of every in-loop
  checkpoint; the gate is cited there and never invoked out of band to correct a running
  loop.
- **Changeset size** —
  [PDR-132](../../../.agent/practice-core/decision-records/PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md)
  owns the round budget and binds it at authoring time.
- **Absorbing adjacent findings** — `pr-lifecycle`'s two-class disposition ruling,
  which the owner ratified, owns the in-flight recovery: CLASS F cures in the PR, CLASS P
  is replied to with its owning ticket (on the Engraph fork, the dated row
  [`ticket-management`](../../../.agent/skills/planning/ticket-management/SKILL-CANONICAL.md#no-tickets-on-the-engraph-fork)
  gives in its place) and resolved without growing the diff. Its general
  form is
  [`concept-exploration`](../../../.agent/skills/cognition/concept-exploration/SKILL-CANONICAL.md) §Loop Dynamics,
  also ratified by the owner, which binds every iterative loop: work the current story does
  not require is routed to a named home, never absorbed, and **individual validity is not
  sufficiency** — correct, relevant, and proportionate are separate conjuncts, tested
  separately.
- **Judgement pipelines** —
  drop nothing for good on one judge's word: ask several who look for different things, keep the
  item, or hold it for a person, and never drop in silence. That is this gate's instrument axis with the
  asymmetry named: cheap checks are proportionate where errors are visible and reversible,
  never where they are silent and terminal.
- **Assurance rigour** —
  [§Agentic Quality](../../../.agent/directives/principles.md#agentic-quality) risk-tiers assurance to
  the harm of getting it wrong, *"never uniform"*.
- **Private instruments** — a wrong-instrument-weight instance. A tool the owner uses alone on
  their machine takes the basest working version: one observation, one pull request, and no
  reviewer fleet unless they ask. Reviewer and accessibility depth is sized by the audience: a
  public service gets it, a private instrument does not. An editor for one person's own use needs
  only to let them read a text and change it; holding it to a public service's accessibility
  requirements wastes their time, their money and your attention. When they say a thing is SIMPLE,
  the measure is what they must attend to, never the estate's doctrine.

**When a domain instance exists, run it, and check that it is really running.** This skill does not
substitute for the mechanical instrument; it is the reason to reach for one, and the fallback when
a domain has none. A rule that says "stop after so many rounds" does nothing until somebody counts
the rounds: with no count, a loop that is not converging looks like steady work. So before you rely
on a trigger, find what feeds it, and start that if nobody has.

**Proper use, and the anti-pattern this gate is not.** This gate fires at shaping
moments — before a decision, before the lenses, at authoring — where a domain skill's
own checkpoint calls it, as `pr-lifecycle`'s step-back does, and as the fallback in a loop
whose domain has no instrument; other running loops it routes to their domain instruments. It is
NOT a mid-loop rescue tool: a manual invocation into an already-running loop (by owner or agent)
is evidence that the domain skill's own checkpoint failed to fire, and the disposition is a defect
report against that skill (PDR-140 clause 8 names this for PR loops), never normalised repeat
rescue. A rescue that works is easy to repeat, and its success hides the fault: the loop recovers
and the checkpoint stays broken. The cure is to make the domain skill's own transitions carry the
checkpoint.

## Where the rest is

The gate above holds the lessons. Two short examples show them at work, each in its own file.

| Read | When |
| --- | --- |
| [`references/worked-instance-unbuilt-tally.md`](../../../.agent/skills/cognition/proportionality/references/worked-instance-unbuilt-tally.md) | When a loop has stopped converging, or you are about to take a question to the owner, and you want to see how a missing count and an unasked sizing question look from inside |
| [`references/worked-instance-dependency-sweep.md`](../../../.agent/skills/cognition/proportionality/references/worked-instance-dependency-sweep.md) | When a bounded ask (an update, a fix) is growing step by defensible step, and you want to see where it should have stopped |

## The success test

This gate has paid its way only if it **changed the size of the work, the weight of the
instrument, or the level the decision routes to**. A pass that confirms the current shape
is a real outcome — record it as a justified no-change verdict with its reason, exactly as
[`metacognition`](../../../.agent/skills/cognition/metacognition/SKILL-CANONICAL.md) requires.

It has failed if it produced a filled-in table, or if it was cited to reduce rigour. The
falsifier is deliberately sharp: **one use of this gate to justify lower quality means the
non-override clause is too weak, and the gate is withdrawn rather than patched** — a cure
that needs its own cure buys false confidence, which is the failure it was written to
prevent.
