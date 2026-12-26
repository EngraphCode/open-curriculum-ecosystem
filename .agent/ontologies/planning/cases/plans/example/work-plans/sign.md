---
id: 01a2b000-0000-7000-8000-000000000028
version: 01a2b014-6a93-7778-83f8-8384fcb3ae17
type: WorkPlan
title: Put up the sign
state: open
kind: new work
serves:
  - id: 01a2b000-0000-7000-8000-00000000003f
    plan: 01a2b000-0000-7000-8000-000000000010
estimate_minutes: 8
writes:
  - example/shelf/sign.md
  - example/docs/guide.md
decisions:
  - id: 01a2b000-0000-7000-8000-000000000040
    question: In which order do the tools stand?
    answer: By name.
find_first:
  - id: 01a2b000-0000-7000-8000-000000000041
    path: example/docs/guide.md
proof_first:
  - id: 01a2b000-0000-7000-8000-000000000042
    proof: 01a2b000-0000-7000-8000-000000000043
update_after:
  - id: 01a2b000-0000-7000-8000-000000000044
    path: example/docs/guide.md
waits_for:
  - id: 01a2b000-0000-7000-8000-000000000045
    plan: 01a2b000-0000-7000-8000-000000000025
criteria:
  - id: 01a2b000-0000-7000-8000-000000000046
    text: The page holds every tool.
    proofs:
      - id: 01a2b000-0000-7000-8000-000000000043
        kind: test
        shows: The test of the page passes.
        runs: example/tests/page.test.ts
---

# Put up the sign

The shelf is no use unread. A clear page saves a question. It is made from the list of tools.

## Job

Write the page from the list of tools, by name.

## Who gains

- A household can read what is on the shelf.
