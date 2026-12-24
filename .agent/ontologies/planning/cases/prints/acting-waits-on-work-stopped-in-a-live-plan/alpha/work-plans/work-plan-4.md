---
id: d91a0400-71fc-4cf9-a82e-73965c91f085
type: WorkPlan
title: Labels that carry the light
number: 4
themes: []
serves: 775b34a8-836c-4a8e-8536-da2eeefd235b
criteria:
  - id: "#c1"
    text: A printed label shows the light in one of three steps
    proofs:
      - kind: test
        shows: A sample label shows the middle step
reviews:
  - perspective: can the sign be told apart in poor light
    reviewer: Desk volunteer
    moment: before the pull request opens
edges:
  - kind: ordering
    plan: 613eff72-6630-4ad6-b00a-1a1110db64ee
    result: the three steps as the search uses them
writes:
  - repository: gamma
    path: labels/light.ts
  - repository: gamma
    search: every file that names the size of a label
estimate_minutes: 30
closed:
  at: 2026-12-23T11:52:15Z
  as: done
---

# Labels that carry the light

This plan is invented, to try the rules that every plan is held to.

## Job

Add a sign for the light to the label that the printer makes.

## Inputs

The three steps of light, from work plan 2.

## Proof first

Three sample labels, one for each step.

## Who gains

A borrower who does not read the language of the label.

## When it stops

If the three signs cannot be told apart in print.
