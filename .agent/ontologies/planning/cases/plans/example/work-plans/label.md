---
id: 01a2b000-0000-7000-8000-000000000018
version: 01a2b014-6a93-77dc-8fe7-34fb94132c8e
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
proof_first:
  - id: 01a2b000-0000-7000-8000-000000000033
    proof: 01a2b000-0000-7000-8000-000000000034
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

## Job

Write the page from the list of tools, by name.

## Who gains

- A household can read what is on the shelf.
