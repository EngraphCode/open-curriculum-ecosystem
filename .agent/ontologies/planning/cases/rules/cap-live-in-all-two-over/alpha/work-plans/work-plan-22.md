---
id: 5969a192-85cf-4b01-8ce0-5fd9dc553936
type: WorkPlan
title: Make labels without the package
number: 1
themes: []
serves: b26ab50d-2de5-42e9-a485-d914bddc16d4
criteria:
  - id: "#c1"
    text: No file names the exposed maker
    proofs:
      - kind: test
        shows: A search for its name finds nothing
edges: []
writes:
  - repository: alpha
    path: labels/make.ts
estimate_minutes: 20
---

# Make labels without the package

This plan is invented, to try the rules that every plan is held to.

## Job

Make a label with what the printer already has.

## Inputs

The advisory, at the address that the delivery plan gives.

## Proof first

A search for the name of the maker, which finds it.

## Who gains

Whoever prints the labels.

## When it stops

If a label can no longer be printed.
