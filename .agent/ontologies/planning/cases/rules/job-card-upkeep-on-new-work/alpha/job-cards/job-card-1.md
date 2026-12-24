---
id: 638a2c7d-6a00-4152-8a88-3e13e867cc93
type: JobCard
title: Count the packets in a drawer, by hand
themes: []
serves: 613eff72-6630-4ad6-b00a-1a1110db64ee
kind: new work
upkeep:
  unused: The older count
writes:
  - repository: alpha
    path: counts/by-hand.txt
called_by: Implementer
tier: light
steps:
  - precondition: The drawer is open
    action: Count the packets
    expected: A number
    evidence: The number
scripted_part:
  script: list-drawers.ts
  match: the name of each drawer
  place: the shelf and the row
---

# Count the packets in a drawer, by hand

This plan is invented, to try the rules that every plan is held to.

## Why it is not a script

Whether two packets stuck together are one or two has to be read from their labels.
