---
id: c1b9f0b3-85c3-4dbe-ac72-37e52f054bcb
type: WorkPlan
title: The list of visits
number: 1
themes: []
serves: 10cef624-85dc-4b17-b849-12b5c4dee6e0
criteria:
  - id: "#c1"
    text: A visit names both schools
    proofs:
      - kind: test
        shows: A sample visit with one school is refused
edges: []
writes:
  - repository: alpha
    path: visits/list.ts
estimate_minutes: 20
closed:
  at: 2026-12-23T11:28:40Z
  as: done
---

# The list of visits

This plan is invented, to try the rules that every plan is held to.

## Job

Write the list of visits between schools.

## Inputs

The visits of one term, in `visits/samples/`.

## Proof first

A sample visit that names one school.

## Who gains

A teacher, who can send seeds along.

## When it stops

If visits are arranged on the day itself.
