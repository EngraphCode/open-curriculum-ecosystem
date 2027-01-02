# .agent/plans/ — the planning estate

The repository's home for **intent and mechanism**: why each piece of
work exists, how it is done, what proves it done, and who ratified it.
For a `*.plan.md` node, everything that moves with the schedule lives in
Linear and is pointed at, never mirrored; the state of any instance of the
code — a deployment, a dashboard, a console — is that system's own record, never this corpus's,
which records the desired outcome and its owner-held proof (the
repository attests completion only up to its own boundary) — the full
contract of such a node is the [plan-node schema](plan-node-schema.md).
A plan under `.agent/plans/tiers/` is governed by the shapes and rule
queries in `.agent/ontologies/planning/`; `pnpm agent-tools:plans` checks it
and prints what is in progress, and what waits for what.

The skill [`plan`](../skills/planning/plan/SKILL-CANONICAL.md) says where a new plan goes.
A `*.plan.md` node is of one of three types: **strategic** (the outcome and
the bet — long-lived, few), **delivery** (one step of a lane — short-lived, archived at
completion), **runbook** (a repeatable procedure). Milestones are not a
plan type: they live in Linear as named observable states of the
product, and the strategic layer points at them. Nor is the **lane** a
plan type: it is the unit of work one seat holds (`.agent/sub-agents/roles.md`
§Lanes), and it spans one or more delivery plans and
tickets — its steps.

Work under a plan in `.agent/plans/tiers/` starts only when
its strategic plan has `agreed`. [The page on upkeep](../skills/planning/plan/references/upkeep.md#when-it-needs-a-yes)
says when a repair needs a yes. **Every `*.plan.md` node is born `sketch`** and
governs no work until it carries a
complete owner-ratification stamp (`ratified_by` + `ratified_date` +
`ratified_where`), but for [upkeep that needs no yes of its own](../skills/planning/plan/references/upkeep.md#in-an-older-node), once the owner has agreed to its strategic plan. Executed is not ratified; the stamp is the
difference, and the estate validator enforces it.

This corpus is the work surface (owner ruling 2026-09-08, verbatim: "we
have an entire, sophisticated, in-repo planning system with multiple
layers of discoverability!"): a lane pointer a seat would leave for a
successor becomes a plan or a line in one, or, if the owner did not ask
for it, is not done, with the reason;
and a question for the owner stands once, under what it holds up — never a board in prose, a
register file, or a queue surface such as repository issues.

_The programme on re-architecting OCE, whose plans are `*.plan.md` nodes: start with the
[programme route](../reports/repo-architecture/oce-rearchitecting/README.md), then
the linked permanent architecture and native bounded nodes. The older
`toolkit-re-architecture` and `oak-open-curriculum-mcp-extraction` records are
superseded history. The strategy index remains the home of wider commitments;
new detailed OCE nodes remain sketches until properly ratified._

## Layout

| Path | Holds |
| --- | --- |
| [`plan-node-schema.md`](plan-node-schema.md) | The contract every `*.plan.md` node conforms to |
| [`impact-areas.md`](impact-areas.md) | The closed, additive registry behind `impact_areas` |
| `strategic/` | Strategic nodes |
| `delivery/` | Delivery plans (steps of the live lanes) |
| `runbooks/` | Operational procedures |
| [`tiers/`](#the-plans-in-tiers) | Plans governed by the shapes and rule queries in `.agent/ontologies/planning/` |
| [`templates/`](templates/README.md) | The three authoring templates, each opening with its ratification block |
| `archive/` | Terminal plans (completed or abandoned, each with its disposition); a superseded `*.plan.md` node keeps its place and names its successor (the schema's status axis) |

Plans are public-repository artefacts: **mechanism only**; anything
internal rides the linked Linear ticket (sensitivity by construction).

## Provenance

The estate structure above was owner-ratified at the planning sitting
(decisions register D23) and its first content ratified at part 2; the
doctrine home is
[ADR-216](../../docs/architecture/architectural-decisions/216-plan-node-estate.md).
Four conserved planning corpora precede this estate, all evidence and
none baselines: the prior 2026-07-21 sketch corpus, archived with
per-artefact dispositions in
[`.agent/plans-v0-sketch-2026-07-21/`](../plans-v0-sketch-2026-07-21/DISPOSITIONS.md);
the conserved pre-reset estate, untouched in
[`.agent/plans-backlog-2026-07/`](../plans-backlog-2026-07/BACKLOG.md);
and the archive tier of the generation before it, in
`.agent/plans-old-archive/`. Their incremental
absorption is governed by the
[`planning-and-intent-estate`](strategic/planning-and-intent-estate.plan.md)
strategic node.

## The plans in tiers/

Every plan in `tiers/` leads up to the vision of this repository,
[`planning-vision.ttl`](tiers/planning-vision.ttl). The check refuses this repository
without it.

One file for each plan: the vision, the initiatives, the strategic plans, the
delivery plans, the work plans and the job cards. Each kind has one folder in `tiers/`,
but for the vision, which is `planning-vision.ttl` in `tiers/` itself;
[`planning.ttl`](../ontologies/planning/planning.ttl) holds the folders, and
how long a plan of each kind may be.

The [planning ontology](../skills/planning/plan/references/planning-ontology.md)
says what each kind of plan is for, and the shapes and rule queries say what each
must hold.

A plan is Turtle. Every file whose name ends in `.ttl` in `tiers/`, at any depth, is
read as a plan. Every page in Markdown there is refused, whatever it is called and whatever
it says: words about the plans stand on this page, and notes go elsewhere.

A file elsewhere in the repository is a plan too, where its type is one of the six
kinds: one in Turtle is refused for its place, and one in Markdown for its form. A template
ends in `.ttl.template`, and is read as no plan of this repository. The pages in Markdown
under `records/non-compliant-plans/`, where old plans stand, are passed over, and any other page
outside `tiers/` that gives neither such a type nor a field that only a plan has is not seen as
a plan.
