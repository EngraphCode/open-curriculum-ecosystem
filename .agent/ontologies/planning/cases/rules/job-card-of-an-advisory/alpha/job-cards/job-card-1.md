---
id: 638a2c7d-6a00-4152-8a88-3e13e867cc93
type: JobCard
title: Count the packets in a drawer, by hand
themes: []
serves: 53bfbee0-3fdd-4dfd-80c0-e92be5957c2a
kind: critical advisory
upkeep:
  source: https://example.org/advisories/2
  rating: critical
reads_only: true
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
