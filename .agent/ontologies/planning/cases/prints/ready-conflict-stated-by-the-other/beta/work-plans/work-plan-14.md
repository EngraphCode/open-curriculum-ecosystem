---
id: f685c833-8db2-4726-86de-4892b60b5ff4
type: WorkPlan
title: A step for the top shelf
number: 8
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
    result: the order of the shelf, which both change
writes:
  - repository: beta
    path: samples/8.txt
estimate_minutes: 20
---

# A step for the top shelf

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
