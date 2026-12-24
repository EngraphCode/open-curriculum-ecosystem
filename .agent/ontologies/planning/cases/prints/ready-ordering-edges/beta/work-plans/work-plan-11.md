---
id: 609a9d3b-24bb-4749-b814-454f6e95227e
type: WorkPlan
title: Send one message
number: 2
themes:
  - alerts
serves: 6b7f3d19-b0fd-43c6-8a35-753da01ae174
criteria:
  - id: "#c1"
    text: A cold evening sends one message to each grower
    proofs:
      - kind: test
        shows: Two sample growers get one message each
edges:
  - kind: ordering
    pull_request: 775b34a8-836c-4a8e-8536-da2eeefd235b#B
    result: the soil on the label
  - kind: ordering
    pull_request: https://example.org/gamma/pull/12
    result: a printer that takes pictures
writes:
  - repository: beta
    path: messages/send.ts
  - repository: beta
    path: settings.txt
estimate_minutes: 30
---

# Send one message

This plan is invented, to try the rules that every plan is held to.

## Job

Send the warning to each grower once.

## Inputs

The list of growers, in `growers/`.

## Proof first

A sample evening that would send two messages to one grower.

## Who gains

A grower, who is warned and not pestered.

## When it stops

If a grower cannot say no to the messages.
