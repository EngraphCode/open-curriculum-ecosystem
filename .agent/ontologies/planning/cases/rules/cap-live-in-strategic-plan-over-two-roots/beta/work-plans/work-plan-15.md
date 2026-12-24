---
id: 5b525345-e118-4c61-b335-d56f4bf76d86
type: WorkPlan
title: The last frost of each street
number: 1
themes: []
serves: 52e21ea6-cf28-462c-b018-68987578d895
criteria:
  - id: "#c1"
    text: Each street has the date of its last frost
    proofs:
      - kind: test
        shows: A street with no date is named
edges: []
writes:
  - repository: beta
    path: frost/last-frost.ts
estimate_minutes: 20
---

# The last frost of each street

This plan is invented, to try the rules that every plan is held to.

## Job

Find the last frost of each street in the readings.

## Inputs

A year of readings, in `readings/samples/`.

## Proof first

A sample street whose last frost is known.

## Who gains

A borrower, who does not sow too early.

## When it stops

If a street has no station.
