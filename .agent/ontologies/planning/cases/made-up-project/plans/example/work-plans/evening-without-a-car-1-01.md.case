---
id: 01a2b1d5-c658-7343-8726-16151e4723d6
version: 01a2b929-12d1-7119-8178-b6d38b75f169
type: WorkPlan
title: Read the bus times
state: done
kind: new work
serves:
  - id: 01a2b1d5-c776-775e-87fc-888efb3412fe
    plan: 01a2b1d5-c527-7b51-82fe-af32774c835c
estimate_minutes: 8
writes:
  - example/map/times.ts
  - example/docs/guide.md
decisions:
  - id: 01a2b1d5-c776-77a4-8b25-78ef9dc200e6
    question: Which day's times does the map show?
    answer: Those of the day on which it is opened.
find_first:
  - id: 01a2b1d5-c776-781d-825e-423069d98c5c
    path: example/docs/guide.md
update_after:
  - id: 01a2b1d5-c776-7a40-8dd9-bc366a80bce1
    path: example/docs/guide.md
criteria:
  - id: 01a2b1d5-c776-7b50-8b14-6f7474ce3522
    text: Every bus of the evening is read, with the time and the position of each later stop.
    proofs:
      - id: 01a2b1d5-c776-785c-81d4-310b9ae9bf3a
        kind: test
        shows: From a made-up timetable with twelve buses in the evening and three outside it, the test gets the twelve, each with the times and positions of its later stops.
        runs: example/tests/minuteabouts.test.ts
---

# Read the bus times

The map has to know when each bus leaves Quilver Steps, and when it is at each later stop. The timetable of the town is open data, in one file with every stop, made new each day. This job reads from it the buses of one evening at one stop, and nothing more.

## Why

The timetable holds every stop of the town and every hour of the day, and the map needs one stop and one evening.

## Job

Write `map/times.ts`. From the timetable file of the day, it gives each bus that leaves Quilver Steps from 17:00 to 23:00, with the stops after it, and for each the time and its position. Then say in the guide where the times come from.

## Who gains

- **The agent who works out the reach**
  - **When:** They start their job, and need each bus of this evening with its later stops.
  - **Value:** Take the buses as data, and leave the timetable file closed.
  - **Happened:** The first try at the reach read the whole file for each place, and was given up.

## Impact

The map is right on the day on which somebody looks at it, since its times are of that day.
