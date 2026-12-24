---
id: 519b8dc8-bbe5-43a2-9702-1ad900e22816
type: DeliveryPlan
title: Search by height
themes:
  - catalogue
state: stopped
why: Few borrowers choose by height
reconsider_when: Five borrowers in one month ask at the desk for a height
place: 4
serves: 64a5e430-2125-4d4c-84c5-9847f9ec7a36
kind: new work
criteria:
  - id: "#c1"
    text: A search by height lists the packets that stay below it
    proofs:
      - kind: test
        shows: A search over sample packets leaves out the tall ones
advances:
  - 64a5e430-2125-4d4c-84c5-9847f9ec7a36#c2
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
  - - 6a42ee02-b1d2-40bd-b03a-327387855d52
pull_requests:
  - id: "#A"
    repository: alpha
    risk: plain
    work_plans:
      - 6a42ee02-b1d2-40bd-b03a-327387855d52
edges: []
---

# Search by height

This plan is invented, to try the rules that every plan is held to.

## Intent

A borrower finds plants that stay below a window.

## Who gains

A borrower with a bed under a window.

## Riskiest assumption

That the height on the packet can be believed. Work plan 1 tests it.

## When it stops

If most packets give no height.
