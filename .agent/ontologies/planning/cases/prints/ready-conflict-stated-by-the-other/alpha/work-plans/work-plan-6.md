---
id: 53bfbee0-3fdd-4dfd-80c0-e92be5957c2a
type: WorkPlan
title: Give back the soil of the older packets
number: 6
themes: []
restores: 64a5e430-2125-4d4c-84c5-9847f9ec7a36#c1
takes_slot_of: 775b34a8-836c-4a8e-8536-da2eeefd235b
kind: bug fix
criteria:
  - id: "#c1"
    text: An older packet shows its soil again
    proofs:
      - kind: test
        shows: A sample packet from the first shelf shows clay
reviews:
  - perspective: premise
    reviewer: Reviewer (strong)
    moment: before anything is written
  - perspective: built as stated
    reviewer: Reviewer (strong)
    moment: before the pull request opens
edges:
  - kind: interface
    plan: 613eff72-6630-4ad6-b00a-1a1110db64ee
    result: the form of a packet, which both read
writes:
  - repository: alpha
    path: packets/first-shelf.txt
estimate_minutes: 15
---

# Give back the soil of the older packets

This plan is invented, to try the rules that every plan is held to.

## Job

Put back the soil that the first shelf lost when it was copied.

## Inputs

The first shelf as it was before the copy, in `packets/`.

## Proof first

A sample packet from the first shelf that shows no soil.

## Who gains

A borrower, who can choose from the first shelf again.

## When it stops

If the older list is lost too.
