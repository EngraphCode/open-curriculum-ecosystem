---
id: 01a2b1d5-c658-7799-8342-60010d66746c
version: 01a2b1d7-4108-7d54-8d7e-c3e05a1be593
type: WorkPlan
title: Work out what twenty minutes reach
state: open
kind: new work
serves:
  - id: 01a2b1d5-c776-7dac-80b0-af87ee8c1da2
    plan: 01a2b1d5-c527-701e-8e7f-800ebf3fd1c7
estimate_minutes: 8
writes:
  - example/map/reach.ts
  - example/docs/guide.md
decisions:
  - id: 01a2b1d5-c776-7155-8640-b3b89b57fb7b
    question: How fast does a person walk?
    answer: 80 metres a minute, over the straight distance and a third more.
find_first:
  - id: 01a2b1d5-c776-7ed6-8c86-17429317f57c
    path: example/docs/guide.md
update_after:
  - id: 01a2b1d5-c776-7234-8388-9a2ff01d6da4
    path: example/docs/guide.md
waits_for:
  - id: 01a2b1d5-c776-7d53-87f9-7ba1385cb594
    plan: 01a2b1d5-c658-7d07-8626-7ce9c85502f5
criteria:
  - id: 01a2b1d5-c776-73b6-8699-77088036485e
    text: Each place within twenty minutes is given with its quicker way, and no other place is given.
    proofs:
      - id: 01a2b1d5-c776-725a-8891-940db1fae61c
        kind: test
        shows: From six made-up places, the test gets the two that a walk reaches and the two that only a bus reaches, and not the two that are too far.
        runs: example/tests/twentyways.test.ts
---

# Work out what twenty minutes reach

A person at the stop can walk, or take a bus and walk on from where they get off. The map has to know which places each way reaches, and in how many minutes. This job works that out from the bus times and from the open list of places, which gives the position of each.

## Job

Write `map/reach.ts`. From a time of day, it gives each place in `data/places.csv` that is at most twenty minutes away, the wait for the bus included, with its minutes and the way there. Where both ways reach a place, it gives the quicker one. Then say in the guide how the minutes are counted.

## Who gains

- A person at the stop gets minutes that they can trust, since the wait for the bus is in them.
