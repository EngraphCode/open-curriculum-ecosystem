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
  - kind: conflict
    plan: 613eff72-6630-4ad6-b00a-1a1110db64ee
    result: the list of packets, which both change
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
