---
id: b2544688-cade-4a79-baf7-3f2b1cccf810
type: WorkPlan
title: Labels that carry the soil
number: 3
themes: []
serves: 775b34a8-836c-4a8e-8536-da2eeefd235b
criteria:
  - id: "#c1"
    text: A printed label names the soil
    proofs:
      - kind: test
        shows: A sample label holds the word for its soil
edges:
  - kind: ordering
    plan: b8493f11-230b-4f6b-b850-c750efcf43ad
    result: the words for soil
  - kind: ordering
    pull_request: https://example.org/gamma/pull/12
    result: a printer that takes longer words
writes:
  - repository: gamma
    path: labels/soil.ts
estimate_minutes: 25
---

# Labels that carry the soil

This plan is invented, to try the rules that every plan is held to.

## Job

Add the soil to the label that the printer makes.

## Inputs

The words from work plan 1.

## Proof first

A sample label with no soil, which is refused.

## Who gains

A borrower at home, who can read the soil from the packet.

## When it stops

If the word does not fit on the label.
