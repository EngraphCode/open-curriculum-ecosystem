---
id: 590a5c17-a3af-408d-85c5-b4faf9063902
type: WorkPlan
title: Take out the reader that nothing calls
number: 1
serves: 8d11d5eb-2127-48ff-a073-2301e1bcf657
kind: maintenance
upkeep:
  unused: The older reader of station files, and the package that it brought
criteria:
  - id: "#c1"
    text: No file names the older reader
    proofs:
      - kind: test
        shows: A search for its name finds nothing
edges: []
writes:
  - repository: beta
    search: every file that names the older reader
estimate_minutes: 15
taken_by:
  role: Implementer
  agent: sample-agent-6
taken_at: 2026-12-20T12:28:40Z
closed:
  at: 2026-12-20T12:40:15Z
  as: done
---

# Take out the reader that nothing calls

This plan is invented, to try the rules that every plan is held to.

## Job

Take out the older reader of station files, with the package that it brought.

## Inputs

The advisory, at the address that delivery plan 7 gives.

## Proof first

A search for the name of the reader, which finds it.

## Who gains

Whoever runs the stations, who is no longer exposed.

## When it stops

If something still calls the reader.
