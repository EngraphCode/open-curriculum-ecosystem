---
id: 0f4a7c52-91d3-4b7e-a6c8-2d5e8b13f970
type: WorkPlan
title: Read the shelf list to its end
themes: []
restores: pkg:npm/sample-shelf-reader
criteria:
  - id: "#c1"
    text: The last shelf is on the list again
    proofs:
      - kind: test
        shows: A sample list of three shelves gives three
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
    path: samples/shelf-list.txt
estimate_minutes: 10
---

# Read the shelf list to its end

This plan is invented, to try the rules that every plan is held to.

## Job

Make the reader give the last shelf too.

## Inputs

The sample lists, in `samples/`.

## Proof first

A sample list of three shelves that gives two.

## Who gains

A borrower, who can find the last shelf again.

## When it stops

If the samples do not show the fault.
