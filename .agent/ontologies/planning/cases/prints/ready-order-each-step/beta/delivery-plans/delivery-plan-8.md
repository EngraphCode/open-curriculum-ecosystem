---
id: 30aad381-43e8-487b-b3ae-b92845a4d570
type: DeliveryPlan
title: One page for each garden
themes:
  - alerts
  - readings
state: live
place: 1
serves: 2a7db614-444c-44cd-9722-9889b9e2d3ef
kind: new work
criteria:
  - id: "#c1"
    text: A cold forecast sends one message
    proofs:
      - kind: test
        shows: A sample forecast below zero gives one message, and a mild one gives none
advances:
  - 2a7db614-444c-44cd-9722-9889b9e2d3ef#c1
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
  - midpoint
  - pull request
stages:
  - - a59b5ad1-b481-472a-9771-1084abfc1b18
    - 9aaeb95c-2b64-426f-a03f-4db85e0c02a1
midpoint: a59b5ad1-b481-472a-9771-1084abfc1b18
pull_requests:
  - id: "#A"
    repository: beta
    risk: ordinary
    work_plans:
      - a59b5ad1-b481-472a-9771-1084abfc1b18
      - 9aaeb95c-2b64-426f-a03f-4db85e0c02a1
edges: []
---

# One page for each garden

This plan is invented, to try the rules that every plan is held to.

## Intent

A grower reads one short message on the evening before a frost.

## Who gains

A grower with an open plot, who can cover the plants before dark.

## Riskiest assumption

That the evening forecast is good enough. Work plan 1 tests it.

## When it stops

If the forecast is wrong on more nights than it is right.
