---
id: 01a2b1d5-c658-7d07-8626-7ce9c85502f5
version: 01a2b1d7-4108-73bf-8cb9-629087b3e73d
type: WorkPlan
title: Read the bus times
state: done
kind: new work
serves:
  - id: 01a2b1d5-c776-77a4-8b25-78ef9dc200e6
    plan: 01a2b1d5-c527-701e-8e7f-800ebf3fd1c7
estimate_minutes: 8
writes:
  - example/map/times.ts
  - example/docs/guide.md
decisions:
  - id: 01a2b1d5-c776-7b50-8b14-6f7474ce3522
    question: Which day's times does the map show?
    answer: Those of the day on which it is opened.
find_first:
  - id: 01a2b1d5-c776-722d-88e2-a9d30cb170f0
    path: example/docs/guide.md
update_after:
  - id: 01a2b1d5-c776-7bf4-8259-e029f1366b12
    path: example/docs/guide.md
criteria:
  - id: 01a2b1d5-c776-7a40-8dd9-bc366a80bce1
    text: Every bus of the evening is read, with the time and the position of each later stop.
    proofs:
      - id: 01a2b1d5-c776-7e0f-8ad8-4e9811e48b6c
        kind: test
        shows: From a made-up timetable with twelve buses in the evening and three outside it, the test gets the twelve, each with the times and positions of its later stops.
        runs: example/tests/twentyways.test.ts
---

# Read the bus times

The map has to know when each bus leaves Sallowfield Steps, and when it is at each later stop. The timetable of the town is open data, in one file with every stop and every day. This job reads from it the buses of one evening at one stop, and nothing more.

## Job

Write `map/times.ts`. From the timetable file and a date, it gives each bus that leaves Sallowfield Steps from 17:00 to 23:00, with the stops after it, and for each the time and its position. Then say in the guide where the times come from.

## Who gains

- The agent who works out the reach has the buses of any evening, and need not open the timetable file.
