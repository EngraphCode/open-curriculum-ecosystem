---
id: cbe3a0cb-b80a-4e8c-955e-586ec806bbcc
type: DeliveryPlan
title: Take out the exposed sorter of lists
themes: []
state: live
restores: pkg:npm/sample-list-sorter
kind: critical advisory
upkeep:
  source: https://example.org/advisories/21
  rating: critical
criteria:
  - id: "#c1"
    text: No list is sorted by the exposed package
    proofs:
      - kind: test
        shows: A list of what is installed does not name it
reviews:
  - perspective: does it reach the goal
    reviewer: Reviewer (strong)
    moment: at the end
work_plan_reviews:
  - perspective: premise
    reviewer: Reviewer (strong)
    moment: before anything is written
  - perspective: built as stated
    reviewer: Reviewer (strong)
    moment: before the pull request opens
briefed_by: Coordinator
checkpoints:
  - tripwire
  - pull request
stages:
  - - c1135498-9bf1-498e-b7d9-149e021075bd
pull_requests:
  - id: "#A"
    repository: alpha
    risk: plain
    work_plans:
      - c1135498-9bf1-498e-b7d9-149e021075bd
edges: []
---

# Take out the exposed sorter of lists

This plan is invented, to try the rules that every plan is held to.

## Intent

No list is sorted with the exposed package.

## Who gains

Whoever keeps the catalogue, who is no longer exposed.

## Riskiest assumption

That the lists are short enough to sort without it. Work plan 1 tests it.

## When it stops

If sorting becomes too slow, when a mended version is taken instead.
