# This repository's plans

Every plan here leads up to a vision, the file `vision.md` beside this page. As
long as there is no `vision.md` here, no other plan passes the check: until the
owner asks for a vision, write
[an older node](../../skills/planning/plan/references/older-plans.md) instead.

One file for each plan: the vision, the initiatives, the strategic plans, the
delivery plans, the work plans and the job cards. Each kind has one folder here,
but for the vision, which is `vision.md` beside this page;
[`planning.ttl`](../../ontologies/planning/planning.ttl) holds the folders, and
how long a plan of each kind may be.

The [planning ontology](../../skills/planning/plan/references/planning-ontology.md)
says what each kind of plan is for, and the shapes and rule queries in
[`.agent/ontologies/planning/`](../../ontologies/planning/) say what each must
hold. `pnpm agent-tools:plans` checks them and prints what is in progress, what
is ready and what blocks the rest.

Every Markdown file in this folder, at any depth, is read as a plan, except a
`README.md` that is none. So a page that is no plan has no place here or in the
folder of a tier, but for a README: notes go elsewhere.

A Markdown file elsewhere in the repository is a plan too, where its `type` is one
of the six kinds, and it is refused for its place. The plans that are not real, such
as templates, are named by folder in [`repositories.json`](../repositories.json).
