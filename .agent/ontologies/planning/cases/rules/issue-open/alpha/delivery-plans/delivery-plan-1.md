---
id: 775b34a8-836c-4a8e-8536-da2eeefd235b
type: DeliveryPlan
title: Search by soil and light
themes:
  - catalogue
state: live
place: 1
serves: 64a5e430-2125-4d4c-84c5-9847f9ec7a36
kind: new work
criteria:
  - id: "#c1"
    text: A search by soil and light lists the packets that suit
    proofs:
      - kind: test
        shows: A search over sample packets gives the expected list
advances:
  - 64a5e430-2125-4d4c-84c5-9847f9ec7a36#c2
reviews:
  - perspective: built as stated
    reviewer: Reviewer (strong)
    moment: before the pull request opens
    pull_request: "#A"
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
  - first work plan
  - tripwire
  - midpoint
  - pull request
stages:
  - - b8493f11-230b-4f6b-b850-c750efcf43ad
    - 613eff72-6630-4ad6-b00a-1a1110db64ee
  - - b2544688-cade-4a79-baf7-3f2b1cccf810
    - d91a0400-71fc-4cf9-a82e-73965c91f085
pull_requests:
  - id: "#A"
    repository: alpha
    risk: ordinary
    work_plans:
      - b8493f11-230b-4f6b-b850-c750efcf43ad
      - 613eff72-6630-4ad6-b00a-1a1110db64ee
  - id: "#B"
    repository: gamma
    risk: high
    work_plans:
      - b2544688-cade-4a79-baf7-3f2b1cccf810
      - d91a0400-71fc-4cf9-a82e-73965c91f085
edges:
  - kind: interface
    plan: 6b7f3d19-b0fd-43c6-8a35-753da01ae174
    result: the form of a town name, which both use
issues:
  - seen: A search for clay also lists packets for sand
    evidence: notes/clay-search.md
    reader: Reviewer (strong)
  - seen: The list is slow to appear on the desk computer
    evidence: notes/desk-computer.md
    reader: Coordinator
---

# Search by soil and light

This plan is invented, to try the rules that every plan is held to.

## Intent

A borrower types a soil and a light, and sees the packets that suit both.

## Who gains

A first-time borrower, who can use the search at the desk.

## Riskiest assumption

That three steps of light are enough to choose by. Work plan 1 tests it.

## When it stops

If the search gives the same list whatever is typed.

## Settled here

The search runs on the desk computer first, because every borrower passes it.
