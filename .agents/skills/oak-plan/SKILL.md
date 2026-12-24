---
name: oak-plan
description: "Write a plan: vision, initiative, strategic, delivery or work plan, job card, or older *.plan.md node or runbook. Use when work needs sequencing before it starts or is given out, or a plan is revised, split or closed. Not for usefulness (user-value)."
---

<!-- Generated from `.agent/skills/planning/plan/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Plan

## Applicability

Create a plan node aligned with the foundation documents, the planning
discipline in
[PDR-018](../../../.agent/practice-core/decision-records/PDR-018-planning-discipline.md),
and the plan-node estate.
The machine-enforced contract of a `*.plan.md` node is the
[plan-node schema](../../../.agent/plans/plan-node-schema.md); the estate validator
runs at the push hook and in CI. A plan under `.agent/plans/tiers/` is governed
by the shapes and rule queries in `.agent/ontologies/planning/`.

A plan goes where the plan it serves is: under `tiers/` if that is there, else as
a `*.plan.md` node. A vision, an initiative, and a plan that `restores` something
go under `tiers/`. A work plan serves only a delivery plan under `tiers/`: a
`*.plan.md` delivery node has none, and lists any slices of its work in its own
body, as Todos. Where no plan exists that the work can truly serve, and it restores
nothing, write no plan file, name no false parent, and put the question of its
place to the owner.

Before you write in another repository, read its own rules, in its `AGENTS.md` or
`CLAUDE.md`: they decide whether you may, and how. Where they do not let you,
write nothing there. To write or change a plan under `tiers/`:

1. For a new plan, copy its tier's template from `assets/`, the folder beside this
   file, into the tier's folder, and fill it in. The
   [table of tiers](../../../.agent/skills/planning/plan/references/planning-ontology.md#tiers) gives the folder and the
   size, and [Writing a plan's file](../../../.agent/skills/planning/plan/references/planning-ontology.md#writing-a-plans-file)
   the name. In the front matter, links go by `id`, never by file name; in the text, by an
   ordinary link. A closed plan stays where it is.

   **A work plan gets its file only when each thing that it waits for can be named
   by an edge**, as [Links](../../../.agent/skills/planning/plan/references/planning-ontology.md#links) says.

   A new work plan that `serves` a delivery plan takes that plan's file name and
   the next free `number` in it, such as `library-hours-2-03.md`. Add its `id`
   there: in `stages`, to the stage it is built in; in `pull_requests`, to the one
   it is built in, or to a new entry of its own. A delivery plan of one stage that
   lists more than one work plan, and no other, also has `midpoint`: the `id` of
   the listed work plan whose end is the middle of the work. Choose it again when
   you add one. Where the delivery plan already has twelve work plans, counting
   those closed and those that take its slot, add none. If you do not run that
   plan, stop, and tell the Coordinator who runs it. If you do, follow "Splitting"
   in the [planning ontology](../../../.agent/skills/planning/plan/references/planning-ontology.md#size-and-splitting-of-a-delivery-plan).
2. Before each commit that changes a plan, stage every change under that
   repository's `.agent/plans/tiers/`. Then run `pnpm agent-tools:plans` in this
   checkout: it checks this repository's plans and prints what is ready. To check
   those of another in their place, give `--root <repository>=<whole path>`: its
   bare name, with no owner, and the path of its `tiers` folder, not of its root,
   such as `--root seed-library=/work/seed-library/.agent/plans/tiers`. It needs
   `pnpm agent-tools:build` first, and again after a pull. Mend each error, and
   read the warnings.

**Before choosing a tier, read the
[planning ontology](../../../.agent/skills/planning/plan/references/planning-ontology.md) whole.** An author whose
tier is given reads of it that tier's part, the limits, "Links" and "Writing a
plan's file".

## Where the rest is

Read the file for the point you are at, in full, before acting.

| Read | When |
| --- | --- |
| [`references/planning-ontology.md`, Giving out work](../../../.agent/skills/planning/plan/references/planning-ontology.md#giving-out-work) | Before work is given out or taken, and before a delivery plan goes live |
| [`references/design-gate.md`](../../../.agent/skills/planning/plan/references/design-gate.md) | Before putting a question or options to the owner (Before Writing, steps 1 and 5), and when "plan X" spans altitudes. Also before rewriting a plan stack that has drifted from the implementation |
| [`references/frontmatter.md`](../../../.agent/skills/planning/plan/references/frontmatter.md) | For a `*.plan.md` node only: when filling its frontmatter, or listing its delivery plans. Also when it awaits a decision from the owner |
| [`references/node-body.md`](../../../.agent/skills/planning/plan/references/node-body.md) | For a `*.plan.md` node only: before writing or revising its body. Also when slicing its work at pickup, and when a fresh session is to implement it |
| [`references/data-pages-rulings.md`](../../../.agent/skills/planning/plan/references/data-pages-rulings.md) | When the deliverable is data; when the plan amends a permanent page or a criterion names one; when an owner ruling or a boundary move lands on a node already authored |
| [`references/vendor-shape.md`](../../../.agent/skills/planning/plan/references/vendor-shape.md) | Before committing a plan that integrates with a vendor. Also when an ADR names commands or argv shapes, and when a third signal fires against the solution's shape |
| [`references/ledger-runbook.md`](../../../.agent/skills/planning/plan/references/ledger-runbook.md) | When the plan's input is "apply all of X". Also when a runbook step changes a live setting, when a procedure touches shared state, and when executing a plan written earlier |
| The last paragraph of [`references/ledger-runbook.md`](../../../.agent/skills/planning/plan/references/ledger-runbook.md) and of [`references/design-gate.md`](../../../.agent/skills/planning/plan/references/design-gate.md) | When you are asked whether an older plan can still be built from |
| [`references/readiness.md`](../../../.agent/skills/planning/plan/references/readiness.md) | Before presenting a plan for ratification: reviewers, the stamp, and each criterion read against the directives. Also before stating or revising an estimate, when two outputs must be the same bytes, and when a ruling widens a ratified scope |
| [`references/completion.md`](../../../.agent/skills/planning/plan/references/completion.md) | Before claiming a plan complete, and before archiving, superseding or closing one; when a family of plans tests a boundary |

## Before Writing

When use value, needs, capabilities, journeys or delivery boundaries still
need defining, define them with a use-value pass (the `user-value` skill,
where the estate carries it) before treating those inputs as settled. That
pass owns their structure and traceability; this skill owns implementation
planning. Use it for local engineering contracts when their consumer,
usefulness or wider contribution is unresolved.

A contract a step depends on is no different: hand the question to the skill
that owns it, never plan around it or invent it. "What must this thing do,
preserve or permit?", "can these individually defined things work
together?" and "does this evidence justify this use of this
specification?" all go to
[`specification`](../../../.agent/skills/specification/SKILL-CANONICAL.md), which answers
each in its own mode: write, connect or assess.
Invoke the owning skill before scheduling the steps that depend on its
answer. The return is a named obligation or gap, never a certificate for
the dependent steps; it gates only those steps, and settled steps proceed.
Authority stays where it is: a dispute over who owns a contract is
preserved for the authority that holds it, never decided by the plan.
Settled work takes no compulsory value or specification pass; reopen a
definition only at a consequential gap.

The five steps below bind the author of a `*.plan.md` node. Under
`.agent/plans/tiers/` they bind the author of a vision, an initiative or a
strategic plan; the author of a delivery plan takes steps 4 and 5. In place of the
steps, the author of a work plan that `serves` a delivery plan reads what that plan
links to, and the author of a job card what its work plan links to, beside the
template and those parts of the planning ontology, and no more. The author of a work
plan that `restores` something reads what it restores and takes steps 4 and 5.

1. **Design gate**: Has the design intent been explored and confirmed
   with the project owner? If the scope is ambiguous or the approach
   has multiple valid paths, run `metacognition` first to explore
   intent, constraints, and trade-offs before committing to a plan
   structure. Do not skip this step for non-trivial work.

   **Frame the problem, not the solution.** Before choosing a structure,
   state the problem as gap + who it harms + mechanism (your causal
   hypothesis) + constraints + what success looks like. A statement that
   already names a solution ("we need X") has skipped the framing. For
   complex plans, rewrites, or high-stakes work, read the
   [grammar of thinking](../../../.agent/reference/grammar-of-thinking.md) as the
   yardstick, and use [`reason`](../../../.agent/skills/cognition/reason/SKILL-CANONICAL.md) to structure
   the framing before committing to plan shape.

2. Read the directives:
   - `.agent/directives/principles.md`
   - `.agent/directives/testing-strategy.md`
   - `.agent/directives/validation-strategy.md`

3. For a plan under `tiers/`, read its tier's template in `assets/`. For a
   `*.plan.md` node, read the estate contract and templates:
   - `.agent/plans/plan-node-schema.md` (the contract)
   - `.agent/plans/templates/README.md` (one template per node type)
   - `.agent/plans/impact-areas.md` (the closed registry)

4. Search by the object before the design starts. List the plan directory
   and read the names, then search the plans, the decision records, the
   skills with their references and the rules for the plan's central noun,
   not for the words the author would have used for the idea. A ratified or
   agreed plan, an accepted record or a procedure a skill holds on the same
   subject is read first; the new plan cites it and adds only what it lacks.

5. Resolve discoverable unknowns before asking the owner. Search the
   repo, vendor docs or CLIs, and existing code first. Take each question
   that remains through the decision lenses, as
   `references/design-gate.md` says, and ask only what they leave open or
   is the owner's alone. Do not guess scope, intent, or acceptance criteria.
   In every plan, whoever writes it, owner silence is never converted into a
   shipped decision; and where records disagree, name both in the plan, with their
   places, and ask whoever may decide: settle nothing by yourself.

## Choose the Node Type First

This section is for a `*.plan.md` node only.

Three node types, typed by directory — a node's type never changes and
its file never moves while live:

| Node type | Purpose | Lives in |
|-----------|---------|----------|
| `strategic` | The outcome and the bet — long-lived, few | `.agent/plans/strategic/` |
| `delivery` | One step of a lane, authored by its implementer at pickup | `.agent/plans/delivery/` |
| `runbook` | A repeatable operational procedure | `.agent/plans/runbooks/` |

Copy the skeleton from the [template of its type](../../../.agent/plans/templates/README.md),
fill it, delete the guidance text.

## Born-Sketch Ratification

Work under a plan in `.agent/plans/tiers/` starts only when the line upwards
from it reaches something that has `agreed` or, through a critical advisory,
ends at a thing we run. The rest of this section is for a `*.plan.md` node only.

Every `*.plan.md` node is born `status: sketch` — however green its checks — and
**governs no work** until it carries a complete owner ratification stamp
(`ratified_by` + `ratified_date` + `ratified_where`, the last a
traceable pointer to where the owner's word lives). Its `status` enum
(`sketch | ratified | superseded | archived`) carries ratification state
only; `superseded` requires a named `superseded_by` successor. Executed
is not ratified. An owner gate that spans many items is presented as ONE
numbered list taking one word, with declines by item number. A sketch delivery node's own stamp
gates nothing when the ratified strategic node names the target and
delegates the authoring to the implementer at pickup; writing a wait on that
stamp rebuilds a gate on the owner that the ruling forbids (2026-10-02 and
2026-10-03).

## Body Requirements

For a `*.plan.md` node they are in `references/node-body.md`. A plan under `tiers/`
opens with its title and a summary, then has the headings of its template and no others.
Nothing internal goes into any plan in a public repository.

In every plan, ask of each acceptance criterion what result would fail it; if none would, it is a
record, not a criterion.

## Authoring Disciplines

### Pre-Author Scope-Vocabulary Check

Before saving any forward-looking framing in a plan body (`Cycle N`,
`Phase N`, `Round N`, `Wave N`, `Next session`, `Follow-on`), ask: *am I
authoring vocabulary that implies scope or commitments the owner did not
authorise?* A series that exists in no owner direction or ratified
artefact is invented obligation. Strip it and use neutral language
naming only what is authorised; where a future commitment IS authorised,
cite the authorising source inline. The check runs at compose time,
never left to review time.

### Schedule It, Sequence It — No Imaginary Flows

Plans commit to concrete sequence positions: a named gate, or a falsifiable
tripwire that a later agent can observe ("when the schema migration lands"),
never a vague conditional ("when we get to it", a bare "next phase"). Put
genuine schedule uncertainty to the owner now, as a question. Automatic
firing conditions for maintenance/meta items whose timing no owner should own,
and `depends_on` ordering (which IS the definite-sequence shape), remain legitimate. A step that needs an
obligation not yet returned from a specification handoff is sequenced
after the return; when that handoff's work is carried by a plan node of
its own, the dependency is a `blocking` `depends_on` edge on it. Under
`tiers/`, a delivery plan or a work plan, and no other, has `edges` in place of
`depends_on`, and a wait for somebody's answer is one of them, as "Waiting" in the
[planning ontology](../../../.agent/skills/planning/plan/references/planning-ontology.md#size-and-splitting-of-a-delivery-plan) says.

## First Question

Before every decision in the plan: **could it be simpler
without compromising quality or value or functionality?**
