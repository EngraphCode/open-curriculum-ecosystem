---
id: b18949e4-3a9f-4afa-9178-5e134d5a579b
type: DeliveryPlan
title: Offers between schools
themes:
  - lending
state: done
place: 1
serves: 3b0f5592-6614-4a1f-93d7-4a8a19f5bc55
kind: new work
criteria:
  - id: "#c1"
    text: An offer reaches every other school
    proofs:
      - kind: test
        shows: Three sample schools each see the offer
advances:
  - 3b0f5592-6614-4a1f-93d7-4a8a19f5bc55#c1
  - 3b0f5592-6614-4a1f-93d7-4a8a19f5bc55#c2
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
  - - 5c1cd56c-73fe-467c-af84-b76f71355fea
pull_requests:
  - id: "#A"
    repository: alpha
    risk: ordinary
    work_plans:
      - 5c1cd56c-73fe-467c-af84-b76f71355fea
edges: []
issues:
  - seen: A search for clay also lists packets for sand
    evidence: notes/clay-search.md
    reader: Reviewer (strong)
---

# Offers between schools

This plan is invented, to try the rules that every plan is held to.

## Intent

A school puts its spare seeds where the others will see them.

## Who gains

A teacher with seeds to spare, and one with none.

## Riskiest assumption

That schools have seeds to spare. Work plan 1 tests it.

## When it stops

If no school makes an offer.
