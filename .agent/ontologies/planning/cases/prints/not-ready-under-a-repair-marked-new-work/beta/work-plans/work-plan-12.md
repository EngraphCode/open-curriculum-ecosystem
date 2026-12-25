---
id: 590a5c17-a3af-408d-85c5-b4faf9063902
type: WorkPlan
title: Read the last line of a station file
number: 1
serves: 8d11d5eb-2127-48ff-a073-2301e1bcf657
kind: bug fix
criteria:
  - id: "#c1"
    text: The change can be seen at the desk
    proofs:
      - kind: test
        shows: A sample gives the expected line
edges: []
writes:
  - repository: beta
    path: samples/590a5c17.txt
estimate_minutes: 10
---

# Read the last line of a station file

This plan is invented, to try the rules that every plan is held to.

## Job

Make the change that the title names.

## Inputs

The samples, in `samples/`.

## Proof first

A sample that gives the wrong line.

## Who gains

A volunteer at the desk, who is asked less.

## When it stops

If the samples do not show the fault.
