# Plan templates

These are for `*.plan.md` nodes alone. The templates for a plan under `tiers/` are in
[`.agent/skills/planning/plan/assets/`](../../skills/planning/plan/assets/).

One template per plan type, each opening with its ratification block so
sketch-vs-ratified is visible at the top of every plan from birth. The
contract they instantiate is the
[plan-node schema](../plan-node-schema.md); the `impact_areas` values
come from the [closed registry](../impact-areas.md).

| Template | Use for |
| --- | --- |
| [`strategic-plan-template.md`](strategic-plan-template.md) | A strategic node: the outcome, the bet, success, and the tempo of its subtree |
| [`delivery-plan-template.md`](delivery-plan-template.md) | One step of a lane, authored by its implementer at pickup |
| [`runbook-plan-template.md`](runbook-plan-template.md) | A repeatable operational procedure |

Copy the skeleton from inside the template's fenced block, fill it,
delete the guidance. Every plan made from these templates is born
`status: sketch` and governs no work until its ratification stamp is
complete, but for [upkeep that needs no yes of its own](../../skills/planning/plan/references/upkeep.md#in-an-older-node),
once the owner has agreed to its strategic plan.

A plan may keep a decision log; its rows are captures, never a ruling's
durable home — the plan skill's `references/older-plans.md` ("A row in a
decision log is only a note") carries the clause.

The pre-D23 authoring templates are dispositioned and conserved in
[`.agent/plans-v0-sketch-2026-07-21/templates/`](../../plans-v0-sketch-2026-07-21/DISPOSITIONS.md);
do not author new plans from them. `components/` is kept because PDR-037
and older plans link to it: no plan is written from it.
The doctrine home for this structure is
[ADR-216](../../../docs/architecture/architectural-decisions/216-plan-node-estate.md).
