---
id: b2e6e3dc-e61b-4ebd-bbc0-e7eeacb1f609
type: DeliveryPlan
title: Take out the exposed reader of pictures
themes: []
state: live
restores: pkg:npm/sample-picture-reader
kind: critical advisory
upkeep:
  source: https://example.org/advisories/19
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
stages:
  - - 1627b2dd-baa2-425b-9d48-76563f87c353
pull_requests:
  - id: "#A"
    repository: alpha
    risk: plain
    work_plans:
      - 1627b2dd-baa2-425b-9d48-76563f87c353
edges: []
---

# Take out the exposed reader of pictures

This plan is invented, to try the rules that every plan is held to.

## Intent

Nothing in use opens a picture with the exposed package.

## Who gains

Whoever runs the desk computer, who is no longer exposed.

## Riskiest assumption

That nothing else needs the package. Work plan 1 tests it.

## When it stops

If the package turns out to be needed, when a mended version is taken instead.
