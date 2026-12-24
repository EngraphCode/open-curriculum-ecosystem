---
id: 9aaeb95c-2b64-426f-a03f-4db85e0c02a1
type: WorkPlan
title: Follow the new size of the page
number: 2
serves: 30aad381-43e8-487b-b3ae-b92845a4d570
kind: maintenance
upkeep:
  changed_outside: The maker changed the size of the paper
criteria:
  - id: "#c1"
    text: The change can be seen at the desk
    proofs:
      - kind: test
        shows: A sample packet gives the expected line
edges: []
writes:
  - repository: beta
    path: samples/2.txt
estimate_minutes: 20
---

# Follow the new size of the page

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
