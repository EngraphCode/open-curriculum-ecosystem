---
id: 30aad381-43e8-487b-b3ae-b92845a4d570
type: DeliveryPlan
title: Take the exposed reader out of the printer
themes: []
state: live
restores: pkg:npm/sample-label-reader
kind: critical advisory
upkeep:
  source: https://example.org/advisories/2
  rating: critical
criteria:
  - id: "#c1"
    text: The exposed package is no longer installed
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
stages: []
pull_requests:
  - id: "#A"
    repository: beta
    risk: plain
    work_plans:
      - 590a5c17-a3af-408d-85c5-b4faf9063902
edges: []
---

# Take the exposed reader out of the printer

This plan is invented, to try the rules that every plan is held to.

## Intent

Nothing in use prints a label with the exposed package.

## Who gains

Whoever runs the printer, who is no longer exposed.

## Riskiest assumption

That nothing else needs the package. No work plan tests it yet.

## When it stops

If the package turns out to be needed, when a mended version is taken instead.
