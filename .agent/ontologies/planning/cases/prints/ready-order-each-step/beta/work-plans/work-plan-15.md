---
id: cf70285d-2119-4eee-8c6f-573fa8b1e591
type: WorkPlan
title: Mend the hole in the shelf of offers
number: 10
restores: 3b0f5592-6614-4a1f-93d7-4a8a19f5bc55#c1
takes_slot_of: 775b34a8-836c-4a8e-8536-da2eeefd235b
kind: critical advisory
upkeep:
  source: https://example.org/advisories/2
  rating: critical
criteria:
  - id: "#c1"
    text: The change can be seen at the desk
    proofs:
      - kind: test
        shows: A sample packet gives the expected line
reviews:
  - perspective: premise
    reviewer: Reviewer (strong)
    moment: before anything is written
edges: []
writes:
  - repository: beta
    path: samples/10.txt
estimate_minutes: 20
---

# Mend the hole in the shelf of offers

This plan is invented, to try the rules that every plan is held to.

## Job

Make the change that the title names.

## Inputs

The sample packets, in `samples/`.

## Proof first

A sample packet that gives the wrong line.

## Who gains

A volunteer at the desk, who is asked less.

## When it stops

If the sample packets do not show the fault.
