---
id: ae403c6e-0b0e-4e83-901d-7586ea930769
type: WorkPlan
title: A call that says the street and the hour
number: 1
themes: []
serves: f86d297e-209f-4a09-ad23-38ba240ad3db
criteria:
  - id: "#c1"
    text: A call says the street and the hour
    proofs:
      - kind: test
        shows: A sample call holds both
edges: []
writes:
  - repository: beta
    path: calls/say-warning.ts
estimate_minutes: 50
taken_by:
  role: Implementer
  agent: sample-agent-4
taken_at: 2026-12-22T12:28:40Z
closed:
  at: 2027-06-01T09:00:00Z
  as: stopped
  why: Growers asked not to be called in the evening
  reconsider_when: Ten growers without a screen ask for a call
  judged_by: the owner
  judgement: "The criterion is not met, and the reason to stop holds: https://example.org/pull/9#comment-2"
---

# A call that says the street and the hour

This plan is invented, to try the rules that every plan is held to.

## Job

Write the words of the call.

## Inputs

The list of streets, in `streets/`.

## Proof first

A sample call with no street.

## Who gains

A grower who does not read messages.

## When it stops

If growers ask not to be called.
