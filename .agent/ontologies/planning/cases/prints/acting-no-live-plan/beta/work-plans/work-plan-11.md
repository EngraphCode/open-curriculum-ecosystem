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
  - kind: conflict
    plan: b83c0551-9d6b-4279-872a-019fe181d92d
    result: the list of settings, which both change
writes:
  - repository: beta
    path: messages/send.ts
  - repository: beta
    path: settings.txt
estimate_minutes: 30
taken_by:
  role: Implementer
  agent: sample-agent-7
taken_at: 2026-12-23T11:40:15Z
closed:
  at: 2026-12-23T12:10:15Z
  as: done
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
