---
classification: core
description: "How everyone who works with the Planning and Delivery framework must act: work waits for its plans, requests become plans, nothing that was asked for is weakened or narrowed, and work is finished before more is started."
---

# Planning and Delivery Rules

These rules are part of the Planning and Delivery framework. They say how we act.
What a plan must be is defined and enforced by the ontology, in `.agent/ontologies/planning/`, and is not repeated here.
How we handle pushes, pull requests, branches, worktrees and reviews is in `.agent/rules/ways-of-working.md`.

Every rule must have two ids, and a new rule gets both when it is written. The six random hex characters in code type are its canonical id: no two rules share one, it never changes, and it is the one to cite. The one in square brackets is for reading, and says which file the rule came into. Numbers are not an order, and none is used twice. A rule that moves to another file keeps both, and gets one more in brackets from that file.

## The human engineer's rules

In their words, or in words that they agreed to, where "I" and "me" are the human engineer:

- [pad-001] `4983f3` Work outside a plan is not permitted. Writing or correcting a plan is planning, not work.
- [pad-002] `c23b43` Work does not start until we have decision complete plans that fully describe that work, at every level of plan, and I have agreed to the strategic plan with its objectives. Job Cards are optional but advised for simple work. The same holds for every work plan that the work depends on, directly or through others.
- [pad-003] `13dbe5` When I ask for a feature, it is written into a plan. If doing so causes problems those problems are brought to me.
- [pad-004] `b09387` The strictness of my requests must not be weakened. It may be strengthened.
- [pad-005] `748cb6` The scope of my requests must not be narrowed.

## When you work on the framework

- [pad-006] `c5c98d` Put every definition, relationship and constraint in the ontology, and none in code, a skill or a page.
- [pad-007] `b4b01c` Add no exception, special case or let-off.
- [pad-008] `db34c3` If a true plan can't be expressed, correct the ontology. Do not bend the plan to fit, and do not loosen the rule. Making that correction is planning, not work. It covers only what refuses the true plan, it is shown to work by rule `c4c55b` [pad-009], and it needs my agreement first.
- [pad-009] `c4c55b` Ontology constraints must be shown to refuse an appropriate range of planted faults, and to accept a correct plan, at authoring or modification time, before being accepted as valid.
- [pad-010] `068dab` Keep the framework general. Name no project, person or account in it: each project supplies its own values.

## When you work on a plan

- [pad-011] `9b3db4` Fix a failure of the check when you find it, before other work goes on. Never hide it or leave it for later.
- [pad-012] `f93d9e` Write plans only as graphs, in the plans folder. Make no other version of them.
- [pad-013] `421c6e` Hide no structure or relationship in a sentence, including who is responsible. If the ontology has no term for it, rule `db34c3` [pad-008] applies.
- [pad-014] `bbb068` Choose a value that identifies an entity from a defined list. Free text is not permitted. If the value is missing from the list, the plan is invalid: make an informed, critical judgement about what to do.

## When you deliver work

- [pad-015] `43dc0a` Work is not considered safe until it has been merged into the default branch. Local branches are not safe. Pushed branches are not safe.
- [pad-016] `30f496` Work being somewhere in Git is not sufficient to count it as safe.
- [pad-017] `938b13` There is a WIP limit on PRs, draft and open. The default value is 3 per human engineer per repo. Local settings may override this. The maximum value is 6 per human engineer per repo, this limit may not be exceeded by any setting. At the limit, put a fix in an open PR, or finish one first.
- [pad-018] `fd1269` Delivery plans on the active path that can safely run in parallel do so. Two can when neither needs the other, directly or through others, and no work of one changes a place that the work of the other changes. Otherwise, do not start a new delivery plan in a repo before the existing work in progress in that repo has been merged into the default branch and is considered safe.
- [pad-019] `93b003` Stop starting, start finishing.
- [pad-020] `93a539` A delivery plan is one PR, and a work plan is a part of that PR. Divide work so that each delivery plan can merge by itself, complete and with every check green.
- [pad-021] `3a4169` Take work in this order of importance: critical fixes, fixes, maintenance, new features.
- [pad-022] `0ad559` Work may not be merged until it is judged to meet its plan's criteria and it passes all checks. The judgement can happen locally.

## What computes and what judges

- [pad-023] `3fa0ac` Programs compute, agents judge.
- [pad-024] `5ffbe4` Ontologies describe shapes. They can require a plan to state its value and impact, but they cannot judge them, or whether the work is worth doing.
- [pad-025] `820d8a` A skill can help an agent understand what it should look for to judge worth in a given circumstance.

## The active path

A critical security risk is active harm. Rushing in a rapid response situation causes more harm than good.

- [pad-026] `e59c96` Work only on the active path.
- [pad-031] `10326e` Write a rapid response plan as soon as active harm is found.
- [pad-032] `257818` Implementation work must not start under a rapid response plan until the human engineer has signed it off.
- [pad-027] `a6ab14` Each project checkout has one path lock, in its primary checkout and outside version control. Every worktree respects it.

## Checks

- [pad-028] `db6211` Checks are required. Checks are not progress. Checks detect harm, they do not create value.
- [pad-029] `4779ee` Every plan must be proven compliant with the ontology, by its check. No work begins under a plan until the check has proven that plan, every plan above it, and every plan it depends on, directly or through others. When a plan changes, that plan and every plan related to it must be proven again. When the version of the Planning and Delivery framework that a project uses changes, every plan in that project must be proven again. Until then, no work begins or goes on under any plan whose proof is out of date.
- [pad-030] `7d6c7a` The ontology and its validation are one framework with one version, which changes whenever either does. Every project uses the latest version on the framework's default branch.
