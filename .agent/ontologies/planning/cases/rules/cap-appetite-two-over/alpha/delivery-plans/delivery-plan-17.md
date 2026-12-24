---
id: 10cef624-85dc-4b17-b849-12b5c4dee6e0
type: DeliveryPlan
title: A calendar of visits
themes:
  - lending
state: done
place: 4
serves: 3b0f5592-6614-4a1f-93d7-4a8a19f5bc55
kind: new work
criteria:
  - id: "#c1"
    text: A visit is seen by both schools
    proofs:
      - kind: test
        shows: A sample visit is listed for the two that it joins
advances:
  - 3b0f5592-6614-4a1f-93d7-4a8a19f5bc55#c1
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
  - - c1b9f0b3-85c3-4dbe-ac72-37e52f054bcb
pull_requests:
  - id: "#A"
    repository: alpha
    risk: plain
    work_plans:
      - c1b9f0b3-85c3-4dbe-ac72-37e52f054bcb
edges: []
---

# A calendar of visits

This plan is invented, to try the rules that every plan is held to.

## Intent

A school sees who comes by next, and can send seeds along.

## Who gains

A teacher who would post the seeds otherwise.

## Riskiest assumption

That visits are known a week before. Work plan 1 tests it.

## When it stops

If visits are arranged on the day itself.
