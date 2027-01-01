---
id: 01a2b000-0000-7000-8000-000000000025
version: 01a2b929-0c4e-76d4-846b-598d11b180e8
type: WorkPlan
title: List the tools
state: open
kind: new work
serves:
  - id: 01a2b000-0000-7000-8000-000000000037
    plan: 01a2b000-0000-7000-8000-000000000010
estimate_minutes: 8
writes:
  - example/shelf/list.md
  - example/docs/guide.md
decisions:
  - id: 01a2b000-0000-7000-8000-000000000038
    question: In which order do the tools stand?
    answer: By name.
find_first:
  - id: 01a2b000-0000-7000-8000-000000000039
    path: example/docs/guide.md
update_after:
  - id: 01a2b000-0000-7000-8000-00000000003c
    path: example/docs/guide.md
waits_for:
  - id: 01a2b000-0000-7000-8000-00000000003d
    plan: 01a2b000-0000-7000-8000-000000000018
criteria:
  - id: 01a2b000-0000-7000-8000-00000000003e
    text: The page holds every tool.
    proofs:
      - id: 01a2b000-0000-7000-8000-00000000003b
        kind: test
        shows: The test of the page passes.
        runs: example/tests/page.test.ts
---

# List the tools

The shelf is no use unread. A clear page saves a question. It is made from the list of tools.

## Why

Nobody can say which tools the library has.

## Job

Write the page from the list of tools, by name.

## Who gains

- **A household that plans a repair**
  - **When:** They choose at home what to borrow.
  - **Value:** Read which tools are there.
  - **Happened:** Three asked last week for a tool that is not there.

## Impact

Fewer walks end with empty hands.
