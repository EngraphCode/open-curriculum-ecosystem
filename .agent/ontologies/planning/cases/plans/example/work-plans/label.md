---
id: 01a2b000-0000-7000-8000-000000000018
version: 01a2b929-0c4e-741c-8092-67aa795b2d3f
type: WorkPlan
title: Label the shelf
state: done
kind: new work
serves:
  - id: 01a2b000-0000-7000-8000-000000000030
    plan: 01a2b000-0000-7000-8000-000000000010
estimate_minutes: 8
writes:
  - example/shelf/labels.md
  - example/docs/guide.md
decisions:
  - id: 01a2b000-0000-7000-8000-000000000031
    question: In which order do the tools stand?
    answer: By name.
find_first:
  - id: 01a2b000-0000-7000-8000-000000000032
    path: example/docs/guide.md
update_after:
  - id: 01a2b000-0000-7000-8000-000000000035
    path: example/docs/guide.md
criteria:
  - id: 01a2b000-0000-7000-8000-000000000036
    text: The page holds every tool.
    proofs:
      - id: 01a2b000-0000-7000-8000-000000000034
        kind: test
        shows: The test of the page passes.
        runs: example/tests/page.test.ts
---

# Label the shelf

The shelf is no use unread. A clear page saves a question. It is made from the list of tools.

## Why

The tools stand on the shelf with nothing to tell them apart.

## Job

Write the page from the list of tools, by name.

## Who gains

- **A household at the shelf**
  - **When:** They look for a tool that they have never used.
  - **Value:** Pick the right tool by its label.
  - **Happened:** On the first morning, a rasp went home as a file.

## Impact

People come back with the job done, and not with the wrong tool.
