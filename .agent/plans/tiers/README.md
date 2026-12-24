# Plans of the planning ontology

This repository's own plans, one file each: vision, initiatives, strategic plans,
delivery plans, work plans and job cards.

The [planning ontology](../../skills/planning/plan/references/planning-ontology.md)
says what each kind of plan is for, and the shapes and rule queries in
[`.agent/ontologies/planning/`](../../ontologies/planning/) say what each must
hold. `pnpm agent-tools:plans` checks them and prints what is in progress, what
is ready and what blocks the rest.

Every other Markdown file in this folder, at any depth, is read as a plan, so
notes go elsewhere.
