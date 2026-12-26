---
id: 01a2b1d7-4108-7ff2-8163-46a354a9f3d1
version: 01a2b1d7-4108-7ff2-8163-46a354a9f3d1
type: JobCard
title: Find which places are listed twice
serves:
  - id: 01a2b1d5-c895-7435-8bb6-6012d18fbf77
    plan: 01a2b1d5-c658-7799-8342-60010d66746c
estimate_minutes: 2
steps:
  - id: 01a2b1d5-c895-726f-844b-6325de6db73d
    place: 1
    precondition: The list of places is there, in `data/places.csv`.
    action: Run the program that prints each pair of places that lie within 50 metres of each other.
    script: example/scripts/pairs.ts
    expected: Each pair stands on a line, with both names and both addresses.
    evidence: The number of lines.
  - id: 01a2b1d5-c895-7920-8fbb-a1d53f15a94d
    place: 2
    precondition: The pairs are printed.
    action: Give each pair one of two marks, `one place` or `two places`.
    recognises: Two names for one place. The address is the same, and one name is a shorter form or another spelling of the other.
    expected: Each pair has one mark, and none has two.
    evidence: The pairs with their marks.
criteria:
  - id: 01a2b1d5-c895-7745-88de-772480bb2547
    text: Each pair that the program prints has one of the two marks.
    proofs:
      - id: 01a2b1d5-c895-7400-896b-cc8a79291bc1
        kind: tool
        shows: The number of marked pairs is the number of lines that the program prints.
        runs: example/scripts/pairs.ts
---

# Find which places are listed twice

Many people add to the open list of places, so one place may stand in it twice, under two names. The map would then show it twice. A program finds the places that lie close together, and somebody has to look at each pair.

## Who gains

- The agent who works out the reach gives each place once.
