---
id: 01a2b1d5-c9bb-7444-831c-a00b78a42662
version: 01a2b1d7-4777-7af7-8fd4-d5cdf567b27e
type: WorkPlan
title: Write how to take the timetable file
state: done
kind: new work
serves:
  - id: 01a2b1d5-c9bb-7d96-8d20-3df262dc7818
    plan: 01a2b1d5-c9bb-7a0e-87b5-5810c32067e8
estimate_minutes: 6
writes:
  - example/docs/guide.md
decisions:
  - id: 01a2b1d5-c9bb-7609-86c1-562ec9c8942a
    question: How long does the file of one day stay at its address?
    answer: Until the next one takes its place, at 04:00.
find_first:
  - id: 01a2b1d5-c9bb-7eab-8dca-fee962bd3a77
    path: example/docs/guide.md
update_after:
  - id: 01a2b1d5-c9bb-75c8-8c6c-3d3c94c2f569
    path: example/docs/guide.md
criteria:
  - id: 01a2b1d5-cadb-744c-8d4c-fce598d92d8d
    text: The guide says where the file is, what each column holds, and when the next one comes.
    proofs:
      - id: 01a2b1d5-cadb-7d76-806a-cc922976f281
        kind: test
        shows: The test finds the address of the file, the name of each column and the hour in the guide.
        runs: example/tests/twentyways.test.ts
---

# Write how to take the timetable file

The file of bus times is public. A person has to know where it is, and what each of its columns holds. The guide gets one paragraph on it.

## Job

Write one paragraph in the guide: where the file is, what each column holds, and that a new one takes its place at 04:00.

## Who gains

- A person can take the file and read it without asking.
