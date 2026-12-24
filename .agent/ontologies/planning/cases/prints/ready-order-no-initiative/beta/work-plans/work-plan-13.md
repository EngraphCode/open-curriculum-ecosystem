---
id: f9ca7654-a7c3-4c9c-b307-58ab302b1037
type: WorkPlan
title: Read the station files with a mended reader
number: 9
serves: 8d11d5eb-2127-48ff-a073-2301e1bcf657
criteria:
  - id: "#c1"
    text: The change can be seen at the desk
    proofs:
      - kind: test
        shows: A sample packet gives the expected line
edges: []
writes:
  - repository: beta
    path: samples/9.txt
estimate_minutes: 20
---

# Read the station files with a mended reader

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
