---
id: 1eb8f6fa-574e-4385-9294-751988f37602
type: DeliveryPlan
title: The weather at each school
themes:
  - readings
state: done
place: 3
serves: 3b0f5592-6614-4a1f-93d7-4a8a19f5bc55
kind: new work
criteria:
  - id: "#c1"
    text: Each school has the readings of its nearest station
    proofs:
      - kind: test
        shows: A sample school gives the station that is nearest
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
  - - 35405d93-b877-43d2-8c4c-a12eaa5c83fd
pull_requests:
  - id: "#A"
    repository: beta
    risk: plain
    work_plans:
      - 35405d93-b877-43d2-8c4c-a12eaa5c83fd
edges: []
---

# The weather at each school

This plan is invented, to try the rules that every plan is held to.

## Intent

A school sees what the weather was where its seeds grew.

## Who gains

A teacher who compares two harvests.

## Riskiest assumption

That a station stands near each school. Work plan 1 tests it.

## When it stops

If the nearest station is a day's walk away.
