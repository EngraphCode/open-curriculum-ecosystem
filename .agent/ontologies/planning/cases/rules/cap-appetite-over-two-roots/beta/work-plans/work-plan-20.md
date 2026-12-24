---
id: 35405d93-b877-43d2-8c4c-a12eaa5c83fd
type: WorkPlan
title: The nearest station
number: 1
themes: []
serves: 1eb8f6fa-574e-4385-9294-751988f37602
criteria:
  - id: "#c1"
    text: Each school has one nearest station
    proofs:
      - kind: test
        shows: Three sample schools give the stations expected
edges: []
writes:
  - repository: beta
    path: stations/nearest.ts
estimate_minutes: 20
closed:
  at: 2026-12-23T11:28:40Z
  as: done
---

# The nearest station

This plan is invented, to try the rules that every plan is held to.

## Job

Find the station that is nearest to each school.

## Inputs

The places of the stations, in `stations/`.

## Proof first

A sample school with no station.

## Who gains

A teacher, who compares two harvests.

## When it stops

If two stations are as near as each other.
