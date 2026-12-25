---
id: 3b86e1d4-5a2f-4c90-8e17-c4f09a6d2b35
type: WorkPlan
title: Show the soil on the packets of the top shelf
themes: []
restores: 64a5e430-2125-4d4c-84c5-9847f9ec7a36#c1
kind: bug fix
criteria:
  - id: "#c1"
    text: A packet from the top shelf shows its soil again
    proofs:
      - kind: test
        shows: A sample packet from the top shelf shows sand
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
    path: packets/top-shelf.txt
estimate_minutes: 10
---

# Show the soil on the packets of the top shelf

This plan is invented, to try the rules that every plan is held to.

## Job

Put back the soil that the top shelf lost.

## Inputs

The top shelf, in `packets/`.

## Proof first

A sample packet from the top shelf that shows no soil.

## Who gains

A borrower, who can choose from the top shelf again.

## When it stops

If the older list is lost too.
