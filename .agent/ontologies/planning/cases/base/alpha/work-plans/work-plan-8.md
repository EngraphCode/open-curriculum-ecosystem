---
id: 5c1cd56c-73fe-467c-af84-b76f71355fea
type: WorkPlan
title: The shelf of offers
number: 1
themes:
  - lending
serves: b18949e4-3a9f-4afa-9178-5e134d5a579b
criteria:
  - id: "#c1"
    text: An offer is seen by the other schools
    proofs:
      - kind: test
        shows: An offer from one sample school is listed for two others
edges: []
writes:
  - repository: alpha
    path: offers/shelf.ts
estimate_minutes: 35
taken_by:
  role: Implementer
  agent: sample-agent-3
taken_at: 2026-12-21T12:28:40Z
closed:
  at: 2026-12-21T12:58:15Z
  as: done
---

# The shelf of offers

This plan is invented, to try the rules that every plan is held to.

## Job

Write the page on which schools offer seeds.

## Inputs

The list of schools, in `schools/`.

## Proof first

An offer that no other school sees.

## Who gains

A teacher, who can offer seeds in one step.

## When it stops

If a school cannot be told apart from another.
