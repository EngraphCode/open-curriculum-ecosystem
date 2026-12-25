---
id: a97d20be-6c41-4f38-b5d2-71e80c3f9a64
type: WorkPlan
title: Read a shelf with no name
themes: []
restores: pkg:npm/sample-shelf-reader
kind: bug fix
criteria:
  - id: "#c1"
    text: A shelf with no name is on the list again
    proofs:
      - kind: test
        shows: A sample shelf with no name is given by its number
reviews:
  - perspective: premise
    reviewer: Reviewer (strong)
    moment: before anything is written
  - perspective: built as stated
    reviewer: Reviewer (strong)
    moment: before the pull request opens
edges: []
writes:
  - repository: alpha
    path: samples/shelf-with-no-name.txt
estimate_minutes: 10
---

# Read a shelf with no name

This plan is invented, to try the rules that every plan is held to.

## Job

Make the reader give a shelf with no name by its number.

## Inputs

The sample shelves, in `samples/`.

## Proof first

A sample shelf with no name that the reader leaves out.

## Who gains

A borrower, who can find that shelf again.

## When it stops

If the samples do not show the fault.
