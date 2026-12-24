---
id: 8d11d5eb-2127-48ff-a073-2301e1bcf657
type: DeliveryPlan
title: Take out the exposed reader of station files
themes: []
state: done
place: 3
serves: bd3d7502-1909-4a6b-91c8-0f25d7d1c580
restores: pkg:npm/sample-station-reader
kind: critical advisory
upkeep:
  source: https://example.org/advisories/1
  rating: critical
advances:
  - bd3d7502-1909-4a6b-91c8-0f25d7d1c580#c1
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
stages:
  - - 590a5c17-a3af-408d-85c5-b4faf9063902
pull_requests:
  - id: "#A"
    repository: beta
    risk: plain
    work_plans:
      - 590a5c17-a3af-408d-85c5-b4faf9063902
edges: []
---

# Take out the exposed reader of station files

This plan is invented, to try the rules that every plan is held to.

## Intent

Nothing in use reads a station file with the exposed package.

## Who gains

Whoever runs the stations, who is no longer exposed.

## Riskiest assumption

That nothing else needs the package. Work plan 1 tests it.

## When it stops

If the package turns out to be needed, when a mended version is taken instead.
