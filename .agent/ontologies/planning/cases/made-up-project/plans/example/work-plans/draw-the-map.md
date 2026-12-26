---
id: 01a2b1d5-c658-7a5d-82f5-e1b80da4c21c
version: 01a2b1d7-4108-7de7-8bc0-5c30e026e79b
type: WorkPlan
title: Draw the map of the stop
state: open
kind: new work
serves:
  - id: 01a2b1d5-c895-7156-81e5-540aa69227b7
    plan: 01a2b1d5-c527-701e-8e7f-800ebf3fd1c7
estimate_minutes: 8
writes:
  - example/map/page.ts
  - example/docs/guide.md
decisions:
  - id: 01a2b1d5-c895-7f06-8029-82b2fcbe3221
    question: In which order does the list give the places?
    answer: By their minutes, the fewest first.
find_first:
  - id: 01a2b1d5-c895-7254-8bea-d6de2eeb04fe
    path: example/docs/guide.md
update_after:
  - id: 01a2b1d5-c895-7576-84e8-1567c49f2001
    path: example/docs/guide.md
waits_for:
  - id: 01a2b1d5-c895-7124-8e37-6eb4fcd8265f
    plan: 01a2b1d5-c658-7799-8342-60010d66746c
criteria:
  - id: 01a2b1d5-c895-7738-8d2c-e4a68debae31
    text: Each place within twenty minutes is on the map and in the list, with its minutes and the way there, and each answer is counted.
    proofs:
      - id: 01a2b1d5-c895-7135-84f8-12f5b75db9c3
        kind: test
        shows: From four made-up places, the test finds the four on the map, and the same four in the list by their minutes. After one answer the count is one.
        runs: example/tests/twentyways.test.ts
---

# Draw the map of the stop

The reach of the stop is worked out, and nobody can see it. A person at a bus stop has a phone in one hand and a few minutes. This job draws the places on one page with the minutes to each, and gives the same places as a list, for whoever cannot see the map.

## Job

Write `map/page.ts`. It draws each place at its position, with its minutes and whether the way is on foot or by bus. Under the map it lists the same places, and asks whether the person went and whether the place was new to them. It counts the answers, and keeps no name. Then say in the guide how to open the page.

## Who gains

- A person at the stop can choose where to go, and sees how to get there.
