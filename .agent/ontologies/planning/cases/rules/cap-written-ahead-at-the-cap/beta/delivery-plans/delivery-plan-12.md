---
id: b769c4de-383a-4627-948c-a9c025688bec
type: DeliveryPlan
title: Warnings on a lamp
themes:
  - alerts
state: written
place: 3
serves: bd3d7502-1909-4a6b-91c8-0f25d7d1c580
kind: new work
criteria:
  - id: "#c1"
    text: The lamp turns blue on the evening before a frost
    proofs:
      - kind: test
        shows: A sample forecast below zero turns the lamp blue
advances:
  - bd3d7502-1909-4a6b-91c8-0f25d7d1c580#c1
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
  - - 36dca551-991c-4afc-b2cc-90f5da56407b
pull_requests:
  - id: "#A"
    repository: beta
    risk: plain
    work_plans:
      - 36dca551-991c-4afc-b2cc-90f5da56407b
edges: []
---

# Warnings on a lamp

This plan is invented, to try the rules that every plan is held to.

## Intent

A grower sees a lamp change its colour before a frost.

## Who gains

A grower who leaves the telephone indoors.

## Riskiest assumption

That a lamp is seen from the plot. Work plan 1 tests it.

## When it stops

If the lamp cannot be seen by day.
