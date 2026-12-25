---
id: 8d11d5eb-2127-48ff-a073-2301e1bcf657
type: DeliveryPlan
title: Mend the reader of station files
themes: []
state: live
restores: pkg:npm/sample-station-reader
kind: bug fix
criteria:
  - id: "#c1"
    text: What was lost is there again
    proofs:
      - kind: test
        shows: A sample gives the expected line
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
    - cf70285d-2119-4eee-8c6f-573fa8b1e591
midpoint: 590a5c17-a3af-408d-85c5-b4faf9063902
pull_requests:
  - id: "#A"
    repository: beta
    risk: plain
    work_plans:
      - 590a5c17-a3af-408d-85c5-b4faf9063902
      - cf70285d-2119-4eee-8c6f-573fa8b1e591
edges: []
---

# Mend the reader of station files

This plan is invented, to try the rules that every plan is held to.

## Intent

The reader reads every station file again.

## Who gains

A volunteer at the desk, who is asked less.

## Riskiest assumption

That the fault is where it seems to be. The first work plan tests it.

## When it stops

If the samples do not show the fault.
