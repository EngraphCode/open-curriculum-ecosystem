---
classification: core
description: "How everyone who works with the Planning and Delivery framework must act: work waits for its plans, requests become plans, nothing that was asked for is weakened or narrowed, and work is finished before more is started."
---

# Planning and Delivery Rules

These rules are part of the Planning and Delivery framework. They say how we act.
What a plan must be is defined and enforced by the ontology, in `.agent/ontologies/planning/`, and is not repeated here.
How we handle pushes, pull requests, branches, worktrees and reviews is in `.agent/rules/ways-of-working.md`.
What a rule must be, and what its ids are, is in `.agent/rules/rules-about-rules.md`.

## What the words mean

"I" and "my" mean the human engineer.

Planning is finding out what a plan must say, writing or correcting a plan, or correcting the ontology so that it can express a true plan. Implementation work is all other work.

A work plan is ready to start when it has a plan at every level that the ontology requires, those plans are decision complete and fully describe its work, and its strategic plan is signed off with its objectives as they now stand.

To depend on a plan is to depend on it directly or through others. Work rests on those of these plans that have not ended: its own plan, every plan above that one and every plan that it depends on. A plan has ended when it is finished or stopped.

A proof is the finding of the check that a plan complies with the ontology. It is up to date while the plan, every plan related to it and the version of the framework that the project uses are unchanged.

Two pieces of work can safely run in parallel when neither needs the other, directly or through others, and no work of one changes a place that the work of the other changes.

An open PR is one that is neither merged nor closed, drafts included.

The WIP limit is a limit on PRs, and not on plans. It is the number in the local settings, or 3 where they give none. The PRs of a human engineer include those that agents open for them.

A correction of the ontology is a change made so that it can express a true plan. To loosen a rule is to let it accept a fault that it refused before.

Graph structure is the parts of a plan, every relationship between them or with other plans, and who is responsible.

The framework is the ontology, its validation and these rules. Its version is that of the ontology and its validation.

The active path is that of the rapid response plan that has not ended or, where there is none, that of the strategic plan that the path lock names.

To define the graphs is to state a definition, a permitted relationship or a constraint of them.

An exception is anything that lets a case past a rule, a special case or a let-off included.

The framework is general when it names no project, person, organisation or account, and holds no value that belongs to one project.

A critical security risk is active harm.

The verdict of an agent reviewer is not a check.

## Principles

These are no rules. They say what the rules are for.

Stop starting, start finishing.

Programs compute, agents judge.

Ontologies describe shapes. They can require a plan to state its value and impact, but they cannot judge them, or whether the work is worth doing.

A skill can help an agent understand what it should look for to judge worth in a given circumstance.

Checks detect harm, they do not create value.

Rushing in a rapid response situation causes more harm than good.

Job Cards are optional but advised for simple work.

At the WIP limit, put a fix in an open PR, or finish one first.

## The human engineer's rules

In their words, or in words that they agreed to:

- [pad-001] `4983f3` Implementation work outside a plan is not permitted.
- [pad-002] `c23b43` Implementation work must not start until it has a plan at every level that the ontology requires.
- [pad-033] `fd14f9` Implementation work must not start until its plans are decision complete.
- [pad-034] `969b33` Implementation work must not start until its plans fully describe it.
- [pad-035] `158e9a` Implementation work must not start under a strategic plan until I have signed off that plan, with its objectives as they now stand.
- [pad-036] `3afc16` Implementation work must not start until every work plan that it depends on is itself ready to start.
- [pad-003] `13dbe5` When I ask for a feature, it is written into a plan.
- [pad-037] `97cae8` When writing a feature that I ask for into a plan causes problems, those problems are brought to me.
- [pad-004] `b09387` The strictness of my requests must not be weakened.
- [pad-005] `748cb6` The scope of my requests must not be narrowed.

## When you work on the framework

- [pad-006] `c5c98d` Define the Planning and Delivery graphs only in the ontology.
- [pad-007] `b4b01c` Add no exception to the framework.
- [pad-008] `db34c3` If a true plan can't be expressed, correct the ontology.
- [pad-038] `4f9a9f` Do not bend a true plan to fit the ontology.
- [pad-039] `aec005` Do not loosen a rule of the ontology.
- [pad-040] `201a5b` A correction of the ontology covers only what keeps the true plan from being expressed.
- [pad-041] `2c473d` A correction of the ontology needs my agreement first.
- [pad-009] `c4c55b` Each constraint of the ontology that is written or changed must be shown to refuse an appropriate range of planted faults before it is accepted as valid.
- [pad-042] `bb4e4a` Each change to the ontology must be shown to accept a correct plan before it is accepted as valid.
- [pad-010] `068dab` Keep the framework general.
- [pad-043] `e4719a` Each project supplies its own values.

## When you work on a plan

- [pad-011] `9b3db4` When you find a failure of the check, fix it before any other work goes on.
- [pad-044] `769d44` Never hide a failure of the check.
- [pad-012] `f93d9e` Write plans only as graphs.
- [pad-045] `e96e1e` Write plans only in the plans folder.
- [pad-046] `14da3d` Make no second copy of a plan, in any form.
- [pad-013] `421c6e` Put no graph structure in a sentence.
- [pad-014] `bbb068` Choose a value that identifies an entity from a defined list.
- [pad-047] `b586e2` A plan that needs a value missing from its defined list is invalid.
- [pad-048] `b5f8f7` When a value is missing from its defined list, make an informed, critical judgement about what to do.
- [pad-049] `a23d7d` When old work is moved into a new form, we bring across concepts, never text.

## When you deliver work

- [pad-015] `43dc0a` Work is not considered safe until it has been merged into the default branch.
- [pad-017] `938b13` The open PRs of one human engineer in one repo must not be more than the WIP limit.
- [pad-050] `5ce3dc` The WIP limit must not be more than 6.
- [pad-051] `5fff91` At the WIP limit, start no work that needs another PR.
- [pad-018] `fd1269` Delivery plans on the active path that can safely run in parallel do so, within the WIP limit.
- [pad-052] `e74e91` A delivery plan that cannot safely run in parallel with the work in progress in its repo must not start until that work is safe.
- [pad-020] `93a539` Deliver each work plan in the PR of its delivery plan.
- [pad-053] `edb8d7` Divide work so that each delivery plan can merge by itself.
- [pad-054] `093c4b` A delivery plan must be complete before its PR merges.
- [pad-021] `3a4169` Take implementation work in this order: critical fixes, fixes, maintenance, new features.
- [pad-022] `0ad559` Implementation work may not be merged until it is judged to meet its plan's criteria.
- [pad-055] `b38c49` Work may not be merged until it passes all checks.

## What computes and what judges

- [pad-023] `3fa0ac` A program must not judge.

## The active path

- [pad-026] `e59c96` Do implementation work only on the active path.
- [pad-031] `10326e` Put active harm into a rapid response plan as soon as it is found.
- [pad-032] `257818` Implementation work must not start under a rapid response plan until I have signed off that plan, as it now stands.
- [pad-027] `a6ab14` Each project checkout has exactly one path lock.
- [pad-056] `ac523e` The path lock is in the primary checkout.
- [pad-057] `98bf2d` The path lock is outside version control.
- [pad-058] `b11fb9` Every worktree respects the path lock.

## Checks

- [pad-028] `db6211` All work must have checks that it has to pass.
- [pad-059] `13e2f2` Checks must not be counted as progress.
- [pad-029] `4779ee` Every plan that has not ended must have an up-to-date proof.
- [pad-060] `30d16b` There must be no implementation work while a plan that it rests on lacks an up-to-date proof.
- [pad-030] `7d6c7a` The ontology and its validation share one version.
- [pad-061] `ce3486` Every change to the ontology or its validation gives a new version.
- [pad-062] `d5fb91` Every project uses the latest version on the default branch of the framework.
