---
id: 01a2b0f0-7317-7dd3-814e-ab2465004f4b
version: 01a2b0f0-e9f4-7a17-8e55-c2c226ac8996
type: WorkPlan
title: Write how to take the ladder
state: done
kind: new work
serves:
  - id: 01a2b0f0-7317-71e6-86e0-728be3f865dd
    plan: 01a2b0f0-7317-7728-8492-8b6372b4f76a
estimate_minutes: 6
writes:
  - example/docs/guide.md
decisions:
  - id: 01a2b0f0-7317-7451-8bca-be8405213c46
    question: How long may a household keep the ladder?
    answer: Until the evening.
find_first:
  - id: 01a2b0f0-7317-7475-82c9-e744ee8061cb
    path: example/docs/guide.md
proof_first:
  - id: 01a2b0f0-7317-75e9-85cf-20edfa9e70ef
    proof: 01a2b0f0-7317-7d2e-8b11-6c3d0701f812
update_after:
  - id: 01a2b0f0-7317-7121-85dc-e06195a11602
    path: example/docs/guide.md
criteria:
  - id: 01a2b0f0-7317-72c5-8043-e03d9eb7336b
    text: The guide says how to take the ladder and hang it back.
    proofs:
      - id: 01a2b0f0-7317-7d2e-8b11-6c3d0701f812
        kind: test
        shows: The test of the page passes.
        runs: example/tests/page.test.ts
---

# Write how to take the ladder

The ladder is in the yard. A household has to know how to take it. The guide gets one paragraph on it.

## Job

Write one paragraph in the guide: where the ladder hangs, and that it is back by the evening.

## Who gains

- A household can read how to take the ladder.
