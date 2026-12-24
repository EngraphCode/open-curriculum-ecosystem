---
id: e3c81d8b-c7a9-4258-b159-28e15e440555
type: WorkPlan
title: Follow the new size of the seed trays
number: 5
themes:
  - catalogue
serves: 775b34a8-836c-4a8e-8536-da2eeefd235b
kind: maintenance
upkeep:
  changed_outside: The maker of the seed trays changed their size
criteria:
  - id: "#c1"
    text: A tray number still leads to the right drawer
    proofs:
      - kind: test
        shows: Each sample tray gives its drawer
edges: []
writes:
  - repository: alpha
    path: drawers/tray-sizes.txt
estimate_minutes: 10
closed:
  at: 2026-12-23T12:10:15Z
  as: stopped
  why: The maker went back to the old size
  reconsider_when: The maker sells the new size again
---

# Follow the new size of the seed trays

This plan is invented, to try the rules that every plan is held to.

## Job

Write the new tray size into the list of drawers.

## Inputs

The sheet that came with the new trays, in `drawers/`.

## Proof first

A sample tray of the new size, which now leads nowhere.

## Who gains

A volunteer, who finds the drawer at the first try.

## When it stops

If the new trays do not fit the drawers at all.
