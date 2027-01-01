---
id: 01a2b1d5-cadb-734a-84e7-0c4cf9b401fc
version: 01a2b929-1605-747d-8e51-9bf29d9c80a5
type: WorkPlan
title: Write how to take the timetable file
state: done
kind: new work
serves:
  - id: 01a2b1d5-c9bb-75c8-8c6c-3d3c94c2f569
    plan: 01a2b1d5-c9bb-7c82-83ba-2beb1752fe2f
estimate_minutes: 6
writes:
  - example/docs/guide.md
decisions:
  - id: 01a2b1d5-c9bb-781f-89ed-5be73295b656
    question: How long does the file of one day stay at its address?
    answer: Until the next one takes its place, at 04:00.
find_first:
  - id: 01a2b1d5-c9bb-7821-850f-818f79aedb1b
    path: example/docs/guide.md
update_after:
  - id: 01a2b1d5-c9bb-727c-887c-acdfe2e0d162
    path: example/docs/guide.md
criteria:
  - id: 01a2b1d5-c9bb-7609-86c1-562ec9c8942a
    text: The guide says where the file is, what each column holds, and when the next one comes.
    proofs:
      - id: 01a2b1d5-cadb-71ba-8d5f-9e2143365023
        kind: test
        shows: The test finds the address of the file, the name of each column and the hour in the guide.
        runs: example/tests/minuteabouts.test.ts
---

# Write how to take the timetable file

The bus company already makes the file of bus times, and it is public. A person has to know where it is, and what each of its columns holds. The guide gets one paragraph on it.

## Why

The file has nine columns, and none of them has a name that says what it holds.

## Job

Write one paragraph in the guide: where the file is, what each column holds, and that a new one takes its place at 04:00.

## Who gains

- **A person who opens the file for the first time**
  - **When:** They see nine columns of numbers, and nobody is there to ask.
  - **Value:** Read the file without asking.
  - **Happened:** Two people wrote to the bus company in one week to ask about the columns.

## Impact

Whoever has an idea for the bus times tries it on the same evening.
