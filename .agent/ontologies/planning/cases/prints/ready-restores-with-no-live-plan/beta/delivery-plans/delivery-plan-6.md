---
id: 6b7f3d19-b0fd-43c6-8a35-753da01ae174
type: DeliveryPlan
title: Warnings by message
themes:
  - alerts
  - readings
state: stopped
why: The telephone company stopped taking messages from a program
reconsider_when: The company takes messages from a program again
place: 2
serves: bd3d7502-1909-4a6b-91c8-0f25d7d1c580
kind: new work
criteria:
  - id: "#c1"
    text: A cold forecast sends one message
    proofs:
      - kind: test
        shows: A sample forecast below zero gives one message, and a mild one gives none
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
  - midpoint
  - pull request
stages:
  - - b83c0551-9d6b-4279-872a-019fe181d92d
    - 609a9d3b-24bb-4749-b814-454f6e95227e
midpoint: b83c0551-9d6b-4279-872a-019fe181d92d
pull_requests:
  - id: "#A"
    repository: beta
    risk: ordinary
    work_plans:
      - b83c0551-9d6b-4279-872a-019fe181d92d
      - 609a9d3b-24bb-4749-b814-454f6e95227e
edges: []
---

# Warnings by message

This plan is invented, to try the rules that every plan is held to.

## Intent

A grower reads one short message on the evening before a frost.

## Who gains

A grower with an open plot, who can cover the plants before dark.

## Riskiest assumption

That the evening forecast is good enough. Work plan 1 tests it.

## When it stops

If the forecast is wrong on more nights than it is right.
