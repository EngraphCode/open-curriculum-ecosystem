---
id: b83c0551-9d6b-4279-872a-019fe181d92d
type: WorkPlan
title: Find the cold evenings
number: 1
themes:
  - readings
serves: 6b7f3d19-b0fd-43c6-8a35-753da01ae174
criteria:
  - id: "#c1"
    text: An evening before a frost is found
    proofs:
      - kind: test
        shows: Ten sample evenings give the three that were followed by frost
edges:
  - kind: conflict
    plan: 609a9d3b-24bb-4749-b814-454f6e95227e
    result: the list of growers, which both change
writes:
  - repository: beta
    path: forecast/cold-evenings.ts
estimate_minutes: 40
taken_by:
  role: Implementer
  agent: sample-agent-5
taken_at: 2026-12-23T12:32:15Z
---

# Find the cold evenings

This plan is invented, to try the rules that every plan is held to.

## Job

Tell from the forecast whether the coming night will bring frost.

## Inputs

Ten evenings of forecasts, in `forecast/samples/`.

## Proof first

The ten evenings, with the three that should be found.

## Who gains

The agent of work plan 2, which knows when to send.

## When it stops

If the forecast does not hold the lowest temperature of the night.
