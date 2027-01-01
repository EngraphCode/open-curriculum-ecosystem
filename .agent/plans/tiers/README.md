# This repository's plans

Every plan here leads up to the vision of this repository,
[`planning-vision.ttl`](planning-vision.ttl). The check refuses this repository
without it.

One file for each plan: the vision, the initiatives, the strategic plans, the
delivery plans, the work plans and the job cards. Each kind has one folder here,
but for the vision, which is `planning-vision.ttl` beside this page;
[`planning.ttl`](../../ontologies/planning/planning.ttl) holds the folders, and
how long a plan of each kind may be.

The [planning ontology](../../skills/planning/plan/references/planning-ontology.md)
says what each kind of plan is for, and the shapes and rule queries in
[`.agent/ontologies/planning/`](../../ontologies/planning/) say what each must
hold. `pnpm agent-tools:plans` checks them and prints what is in progress, what
is ready and what blocks the rest.

A plan is Turtle. Every file whose name ends in `.ttl` in this folder, at any depth, is
read as a plan, and a Markdown file is refused, except a `README.md` with words about
the plans. Notes go elsewhere.

A file elsewhere in the repository is a plan too, where its type is one of the six
kinds: one in Turtle is refused for its place, and one in Markdown for its form. A template
ends in `.ttl.template`, and is read as no plan of this repository. Only old plans in Markdown under
`records/non-compliant-plans/` are passed over.
