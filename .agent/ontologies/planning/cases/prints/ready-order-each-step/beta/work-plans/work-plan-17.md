---
id: b77022b0-ef74-40df-a6d5-294f3c2349df
type: WorkPlan
title: Follow the new form of the forecast
number: 3
serves: 6b7f3d19-b0fd-43c6-8a35-753da01ae174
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
    path: samples/3.txt
estimate_minutes: 20
---

# Follow the new form of the forecast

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
