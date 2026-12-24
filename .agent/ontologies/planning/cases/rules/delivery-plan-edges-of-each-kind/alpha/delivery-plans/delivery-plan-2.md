---
id: 038b3b4c-c922-4dc2-a621-9a9987e9c488
type: DeliveryPlan
title: Pictures of each soil
themes: []
state: written
place: 2
serves: 64a5e430-2125-4d4c-84c5-9847f9ec7a36
kind: new work
criteria:
  - id: "#c1"
    text: Each soil has a picture beside its name
    proofs:
      - kind: test
        shows: A soil with no picture is refused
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
  - first work plan
  - tripwire
  - pull request
stages:
  - - e5178df0-d0ac-4d03-8fde-15927e2e81bd
pull_requests:
  - id: "#A"
    repository: alpha
    risk: plain
    work_plans:
      - e5178df0-d0ac-4d03-8fde-15927e2e81bd
edges:
  - kind: interface
    plan: 6b7f3d19-b0fd-43c6-8a35-753da01ae174
    result: the form of a soil name, which both use
  - kind: conflict
    plan: 212bbcfb-0f5b-4a59-b5c6-cd5b50a85420
    result: the page of soils, which both write
  - kind: ordering
    plan: 775b34a8-836c-4a8e-8536-da2eeefd235b
    result: the search shows a soil by its name
---

# Pictures of each soil

This plan is invented, to try the rules that every plan is held to.

## Intent

A borrower who does not know the name of their soil finds it by its picture.

## Who gains

A borrower who has never tested a soil.

## Riskiest assumption

That soils can be told apart in a picture. Work plan 1 tests it.

## When it stops

If two volunteers name the same picture differently.
