# This repository's plans

Every plan here leads up to the vision of this repository,
[`planning-vision.md`](planning-vision.md). The check refuses this repository
without it.

One file for each plan: the vision, the initiatives, the strategic plans, the
delivery plans, the work plans and the job cards. Each kind has one folder here,
but for the vision, which is `planning-vision.md` beside this page;
[`planning.ttl`](../../ontologies/planning/planning.ttl) holds the folders, and
how long a plan of each kind may be.

The [planning ontology](../../skills/planning/plan/references/planning-ontology.md)
says what each kind of plan is for, and the shapes and rule queries in
[`.agent/ontologies/planning/`](../../ontologies/planning/) say what each must
hold. `pnpm agent-tools:plans` checks them and prints what is in progress, what
is ready and what blocks the rest.

Every Markdown file and every Turtle file (`.ttl`) in this folder, at any depth, is
read as a plan, except a `README.md` that is none. A plan stands in one form, a page
or Turtle: both together are refused as `duplicate-id`. So a page that is no plan
has no place here or in the folder of a tier, but for a README: notes go elsewhere.

A Markdown or Turtle file elsewhere in the repository is a plan too, where its type is
one of the six kinds, and it is refused for its place. A template ends in `.ttl.template`,
and is read as no plan of this repository. Other plans that are not real, such as the cases
of the rules, are named by folder in [`repositories.json`](../repositories.json).
