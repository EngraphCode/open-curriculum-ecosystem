---
id: f86d297e-209f-4a09-ad23-38ba240ad3db
type: DeliveryPlan
title: Warnings by telephone
themes:
  - alerts
state: stopped
why: Criterion 2 is not met. The calls for the first street are in use, and those for the other streets would cost more than they are worth to us
reconsider_when: The telephone company offers calls at no charge
place: 1
serves: bd3d7502-1909-4a6b-91c8-0f25d7d1c580
kind: new work
criteria:
  - id: "#c1"
    text: A grower hears the warning in a call
    proofs:
      - kind: test
        shows: A sample call says the street and the hour
  - id: "#c2"
    text: A grower in any street can ask for a call
    proofs:
      - kind: test
        shows: A sample call for each street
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
  - first work plan
  - tripwire
  - pull request
stages:
  - - ae403c6e-0b0e-4e83-901d-7586ea930769
pull_requests:
  - id: "#A"
    repository: beta
    risk: ordinary
    work_plans:
      - ae403c6e-0b0e-4e83-901d-7586ea930769
edges: []
---

# Warnings by telephone

This plan is invented, to try the rules that every plan is held to.

## Intent

A grower without a screen is warned by a call.

## Who gains

A grower who does not read messages.

## Riskiest assumption

That an evening call is welcome. Work plan 1 tests it.

## When it stops

If calls for every street cost more than they are worth to us, which is what stopped it.
