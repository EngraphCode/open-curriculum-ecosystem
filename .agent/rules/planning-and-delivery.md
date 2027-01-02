---
classification: core
description: "How everyone who works with the Planning and Delivery framework must act: work waits for its plans, requests become plans, nothing that was asked for is weakened or narrowed, and work is finished before more is started."
---

# Planning and Delivery Rules

These rules are part of the Planning and Delivery framework. They say how we act.
What a plan must be is defined and enforced by the ontology, in `.agent/ontologies/planning/`, and is not repeated here.
How we handle pushes, pull requests, branches, worktrees and reviews is in `.agent/rules/ways-of-working.md`.

## The human engineer's rules

In their words, or in words that they agreed to, where "I" and "me" are the human engineer:

0. Work outside a plan is not permitted. Writing or correcting a plan is planning, not work.
1. Work does not start until we have decision complete plans that fully describe that work, at every level of plan, and I have agreed to the strategic plan with its objectives. Job Cards are optional but advised for simple work. The same holds for every work plan that the work depends on, directly or through others.
2. When I ask for a feature, it is written into a plan. If doing so causes problems those problems are brought to me.
3. The strictness of my requests must not be weakened. It may be strengthened.
4. The scope of my requests must not be narrowed.

## When you work on the framework

5. Put every definition, relationship and constraint in the ontology, and none in code, a skill or a page.
6. Add no exception, special case or let-off.
7. If a true plan can't be expressed, correct the ontology. Do not bend the plan to fit, and do not loosen the rule. Making that correction is planning, not work. It covers only what refuses the true plan, it is shown to work by rule 8, and it needs my agreement first.
8. Ontology constraints must be shown to refuse an appropriate range of planted faults, and to accept a correct plan, at authoring or modification time, before being accepted as valid.
9. Keep the framework general. Name no project, person or account in it: each project supplies its own values.

## When you work on a plan

10. Fix a failure of the check when you find it, before other work goes on. Never hide it or leave it for later.
11. Write plans only as graphs, in the plans folder. Make no other version of them.
12. Hide no structure or relationship in a sentence, including who is responsible. If the ontology has no term for it, rule 7 applies.
13. Choose a value that identifies an entity from a defined list. Free text is not permitted. If the value is missing from the list, the plan is invalid: make an informed, critical judgement about what to do.

## When you deliver work

14. Work is not considered safe until it has been merged into the default branch. Local branches are not safe. Pushed branches are not safe.
15. Work being somewhere in Git is not sufficient to count it as safe.
16. There is a WIP limit on PRs, draft and open. The default value is 3 per human engineer per repo. Local settings may override this. The maximum value is 6 per human engineer per repo, this limit may not be exceeded by any setting. At the limit, put a fix in an open PR, or finish one first.
17. Delivery plans on the active path that can safely run in parallel do so. Two can when neither needs the other, directly or through others, and no work of one changes a place that the work of the other changes. Otherwise, do not start a new delivery plan in a repo before the existing work in progress in that repo has been merged into the default branch and is considered safe.
18. Stop starting, start finishing.
19. A delivery plan is one PR, and a work plan is a part of that PR. Divide work so that each delivery plan can merge by itself, complete and with every check green.
20. Take work in this order of importance: critical fixes, fixes, maintenance, new features.
21. Work may not be merged until it is judged to meet its plan's criteria and it passes all checks. The judgement can happen locally.

## What computes and what judges

22. Programs compute, agents judge.
23. Ontologies describe shapes. They can require a plan to state its value and impact, but they cannot judge them, or whether the work is worth doing.
24. A skill can help an agent understand what it should look for to judge worth in a given circumstance.

## The active path

25. Work only on the active path. Only active harm overrides this, and a critical security risk counts as active harm: end the harm first, then plan whatever is left.
26. Each project checkout has one path lock, in its primary checkout and outside version control. Every worktree respects it.

## Checks

27. Checks are required. Checks are not progress. Checks detect harm, they do not create value.
28. Every plan must be proven compliant with the ontology, by its check. No work begins under a plan until the check has proven that plan, every plan above it, and every plan it depends on, directly or through others. When a plan changes, that plan and every plan related to it must be proven again. When the version of the Planning and Delivery framework that a project uses changes, every plan in that project must be proven again. Until then, no work begins or goes on under any plan whose proof is out of date.
29. The ontology and its validation are one framework with one version, which changes whenever either does. Every project uses the latest version on the framework's default branch.
