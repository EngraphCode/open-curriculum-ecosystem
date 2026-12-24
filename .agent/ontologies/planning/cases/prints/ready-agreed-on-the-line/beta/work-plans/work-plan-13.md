---
id: f9ca7654-a7c3-4c9c-b307-58ab302b1037
type: WorkPlan
title: Take the exposed reader out of the printer
restores: pkg:npm/sample-label-reader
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
    path: samples/7.txt
estimate_minutes: 20
---

# Take the exposed reader out of the printer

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
