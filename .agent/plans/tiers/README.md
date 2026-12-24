# This repository's plans

One file for each plan: the vision, the initiatives, the strategic plans, the
delivery plans, the work plans and the job cards.

The [planning ontology](../../skills/planning/plan/references/planning-ontology.md)
says what each kind of plan is for, and the shapes and rule queries in
[`.agent/ontologies/planning/`](../../ontologies/planning/) say what each must
hold. `pnpm agent-tools:plans` checks them and prints what is in progress, what
is ready and what blocks the rest.

Every Markdown file in this folder, at any depth, is read as a plan, except one
named `README.md`, so notes go elsewhere.
