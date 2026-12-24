---
id: f685c833-8db2-4726-86de-4892b60b5ff4
type: WorkPlan
title: Take the exposed reader out of the packets
number: 8
restores: 64a5e430-2125-4d4c-84c5-9847f9ec7a36#c1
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
    path: samples/8.txt
estimate_minutes: 20
---

# Take the exposed reader out of the packets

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
