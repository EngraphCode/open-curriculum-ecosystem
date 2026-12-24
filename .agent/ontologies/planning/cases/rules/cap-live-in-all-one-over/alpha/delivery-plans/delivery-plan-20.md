---
id: b26ab50d-2de5-42e9-a485-d914bddc16d4
type: DeliveryPlan
title: Take out the exposed maker of labels
themes: []
state: live
restores: pkg:npm/sample-label-maker
kind: critical advisory
upkeep:
  source: https://example.org/advisories/20
  rating: critical
criteria:
  - id: "#c1"
    text: No label is made by the exposed package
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
  - - 5969a192-85cf-4b01-8ce0-5fd9dc553936
pull_requests:
  - id: "#A"
    repository: alpha
    risk: plain
    work_plans:
      - 5969a192-85cf-4b01-8ce0-5fd9dc553936
edges: []
---

# Take out the exposed maker of labels

This plan is invented, to try the rules that every plan is held to.

## Intent

No label is made with the exposed package.

## Who gains

Whoever prints the labels, who is no longer exposed.

## Riskiest assumption

That the printer can do without it. Work plan 1 tests it.

## When it stops

If the printer cannot, when a mended version is taken instead.
