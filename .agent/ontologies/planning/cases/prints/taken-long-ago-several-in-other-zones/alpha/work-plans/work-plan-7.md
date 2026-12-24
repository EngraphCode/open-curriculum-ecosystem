---
id: e5178df0-d0ac-4d03-8fde-15927e2e81bd
type: WorkPlan
title: One picture for each soil
number: 1
themes:
  - catalogue
serves: 038b3b4c-c922-4dc2-a621-9a9987e9c488
criteria:
  - id: "#c1"
    text: Each word for a soil has one picture
    proofs:
      - kind: test
        shows: A soil with no picture is named
edges:
  - kind: ordering
    pull_request: 775b34a8-836c-4a8e-8536-da2eeefd235b#B
    result: the soil on the label
  - kind: ordering
    pull_request: https://example.org/gamma/pull/12
    result: a printer that takes pictures
writes:
  - repository: alpha
    path: pictures
estimate_minutes: 40
taken_by:
  role: Implementer
  agent: sample-agent-7
taken_at: 2026-12-23T12:20:15Z
---

# One picture for each soil

This plan is invented, to try the rules that every plan is held to.

## Job

Add a picture for each soil on the list of words.

## Inputs

The words for soil, in `words/soil-and-light.txt`.

## Proof first

A soil with no picture, which is named.

## Who gains

A borrower who does not know the name of their soil.

## When it stops

If two soils look the same in every picture.
