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
  - id: "#c2"
    text: There is such a call for every street
    proofs:
      - kind: test
        shows: No street is without a call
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
  at: 2026-12-22T12:48:15Z
  as: stopped
  why: Criterion 2 is not met. The calls for the first street are in use, and those for the other streets would cost more than they are worth to us
  reconsider_when: The telephone company offers calls at no charge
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

If calls for every street cost more than they are worth to us.
