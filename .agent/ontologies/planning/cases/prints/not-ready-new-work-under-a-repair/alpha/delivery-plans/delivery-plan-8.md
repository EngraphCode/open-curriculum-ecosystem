---
id: 30aad381-43e8-487b-b3ae-b92845a4d570
type: DeliveryPlan
title: Mend the soil on the older packets
themes: []
state: live
restores: 64a5e430-2125-4d4c-84c5-9847f9ec7a36#c1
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
  - - f9ca7654-a7c3-4c9c-b307-58ab302b1037
    - f685c833-8db2-4726-86de-4892b60b5ff4
midpoint: f9ca7654-a7c3-4c9c-b307-58ab302b1037
pull_requests:
  - id: "#A"
    repository: alpha
    risk: plain
    work_plans:
      - f9ca7654-a7c3-4c9c-b307-58ab302b1037
      - f685c833-8db2-4726-86de-4892b60b5ff4
edges: []
---

# Mend the soil on the older packets

This plan is invented, to try the rules that every plan is held to.

## Intent

Every packet shows its soil again.

## Who gains

A volunteer at the desk, who is asked less.

## Riskiest assumption

That the fault is where it seems to be. The first work plan tests it.

## When it stops

If the samples do not show the fault.
