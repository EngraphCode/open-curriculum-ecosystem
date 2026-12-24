---
id: f9ca7654-a7c3-4c9c-b307-58ab302b1037
type: WorkPlan
title: A frame for the labels
number: 7
serves: 775b34a8-836c-4a8e-8536-da2eeefd235b
criteria:
  - id: "#c1"
    text: The change can be seen at the desk
    proofs:
      - kind: test
        shows: A sample packet gives the expected line
edges:
  - kind: ordering
    plan: b8493f11-230b-4f6b-b850-c750efcf43ad
    result: the words for soil
  - kind: ordering
    plan: b2544688-cade-4a79-baf7-3f2b1cccf810
    result: the size of a label
writes:
  - repository: beta
    path: samples/7.txt
estimate_minutes: 20
---

# A frame for the labels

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
