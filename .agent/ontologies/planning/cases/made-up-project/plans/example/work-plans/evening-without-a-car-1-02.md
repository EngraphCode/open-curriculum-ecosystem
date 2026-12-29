---
id: 01a2b1d5-c658-7e2b-8df0-f5cebf6b57c2
version: 01a2b929-12d1-7ffb-8989-54877a51e4ff
type: WorkPlan
title: Work out what twenty minutes reach
state: open
kind: new work
serves:
  - id: 01a2b1d5-c776-7bf4-8259-e029f1366b12
    plan: 01a2b1d5-c527-7b51-82fe-af32774c835c
estimate_minutes: 8
writes:
  - example/map/reach.ts
  - example/docs/guide.md
decisions:
  - id: 01a2b1d5-c776-7c78-8cbc-369ba6eb2af0
    question: How fast does a person walk?
    answer: 80 metres a minute, over the straight distance and a third more.
find_first:
  - id: 01a2b1d5-c776-7d53-87f9-7ba1385cb594
    path: example/docs/guide.md
update_after:
  - id: 01a2b1d5-c776-7e0f-8ad8-4e9811e48b6c
    path: example/docs/guide.md
waits_for:
  - id: 01a2b1d5-c776-7e20-8a0b-d177b7dc76f2
    plan: 01a2b1d5-c658-7343-8726-16151e4723d6
criteria:
  - id: 01a2b1d5-c776-7ed6-8c86-17429317f57c
    text: Each place within twenty minutes is given with its quicker way, and no other place is given.
    proofs:
      - id: 01a2b1d5-c776-7dac-80b0-af87ee8c1da2
        kind: test
        shows: From six made-up places, the test gets one that only a walk reaches, two that only a bus reaches and one that both reach, by the quicker way, and not the two that are too far.
        runs: example/tests/minuteabouts.test.ts
---

# Work out what twenty minutes reach

A person at the stop can walk, or take a bus and walk on from where they get off. The map has to know which places each way reaches, and in how many minutes. This job works that out from the bus times and from the open list of places, which gives the position of each.

## Why

A straight line on a map says that a place is near. It leaves out the wait for the bus, and that decides whether anybody gets there.

## Job

Write `map/reach.ts`. From a time of day, it gives each place in `data/places.csv` that is at most twenty minutes away, the wait for the bus included, with its minutes and the way there. Where both ways reach a place, it gives the quicker one. The pairs that the job card marks `one place` stand in a list in this file, and each is given once. Then say in the guide how the minutes are counted.

## Who gains

- **A person at the stop with twenty minutes**
  - **When:** They look at a place on the map, and wonder whether they would be there in time.
  - **Value:** Trust the minutes, since the wait for the bus is in them.
  - **Happened:** On another map a person read six minutes, and it took them thirty.

## Impact

Whoever goes out once by the map arrives when it said, and goes again.
