---
id: 01a2b1d5-c658-7fb4-87da-94706f83cfea
version: 01a2b929-12d1-7b80-8763-3609e1e8739b
type: WorkPlan
title: Draw the map of the stop
state: open
kind: new work
serves:
  - id: 01a2b1d5-c895-7124-8e37-6eb4fcd8265f
    plan: 01a2b1d5-c527-7b51-82fe-af32774c835c
estimate_minutes: 8
writes:
  - example/map/page.ts
  - example/docs/guide.md
decisions:
  - id: 01a2b1d5-c895-7135-84f8-12f5b75db9c3
    question: Where are the answers kept?
    answer: In `data/answers.csv` on the server of the page, each as the day and two answers, yes or no.
find_first:
  - id: 01a2b1d5-c895-7156-81e5-540aa69227b7
    path: example/docs/guide.md
update_after:
  - id: 01a2b1d5-c895-7254-8bea-d6de2eeb04fe
    path: example/docs/guide.md
waits_for:
  - id: 01a2b1d5-c895-726f-844b-6325de6db73d
    plan: 01a2b1d5-c658-7e2b-8df0-f5cebf6b57c2
criteria:
  - id: 01a2b1d5-c895-72b7-8e47-0b88061fd131
    text: Each place within twenty minutes is on the map and in the list, with its minutes and the way there, and each answer is kept with its day.
    proofs:
      - id: 01a2b1d5-c895-7159-8bb9-204030e69304
        kind: test
        shows: From four made-up places, the test finds the four on the map and the same four in the list, the fewest minutes first, each with its minutes and its way. After one answer, the file of answers holds one line, with its day.
        runs: example/tests/minuteabouts.test.ts
---

# Draw the map of the stop

The reach of the stop is worked out, and nobody can see it. A person at a bus stop has a phone in one hand and a few minutes. This job draws the places on one page with the minutes to each, and gives the same places as a list, for whoever cannot see the map.

## Why

The minutes to each place are worked out, and they stand in a file that nobody at a bus stop can open.

## Job

Write `map/page.ts`. For the time at which it is opened, or 17:00 if that is earlier, it draws each place as a point, with its minutes and its way, and with no streets behind. Below, it lists the places, the fewest minutes first, and says that the times are those of the timetable and that the way home is not checked. It asks people to come back and say whether they went, and whether the place was new to them. It keeps each answer, and no name. Then say in the guide how to open the page.

## Who gains

- **A person at the stop**
  - **When:** They have a phone in one hand and a few minutes before the bus comes.
  - **Value:** Choose where to go, and see how to get there.
  - **Not yet:** The address goes up at the stop when the page is ready, and about ninety people wait there each evening.

## Impact

Some of those who wait take the other bus, to a place where they have never been.
