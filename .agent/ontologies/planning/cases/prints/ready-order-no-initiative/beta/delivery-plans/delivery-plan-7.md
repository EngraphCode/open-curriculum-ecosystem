---
id: 8d11d5eb-2127-48ff-a073-2301e1bcf657
type: DeliveryPlan
title: Take out the exposed reader of station files
themes: []
state: live
restores: pkg:npm/sample-station-reader
kind: critical advisory
upkeep:
  source: https://example.org/advisories/1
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
agreed:
  at: 2026-12-22T13:21:47Z
  where: notes/third-meeting.md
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
  - - f9ca7654-a7c3-4c9c-b307-58ab302b1037
    - 590a5c17-a3af-408d-85c5-b4faf9063902
midpoint: f9ca7654-a7c3-4c9c-b307-58ab302b1037
pull_requests:
  - id: "#A"
    repository: beta
    risk: plain
    work_plans:
      - f9ca7654-a7c3-4c9c-b307-58ab302b1037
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
