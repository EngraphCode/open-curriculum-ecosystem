---
id: 01a2b3d3-f79f-7b4f-8c1a-d2e1e7bc88f5
version: 01a2b3d3-f79f-7b4f-8c1a-d2e1e7bc88f5
type: JobCard
title: Find which places are listed twice
serves:
  - id: 01a2b1d5-c895-72c8-8eca-9caeaf030a2e
    plan: 01a2b1d5-c658-7e2b-8df0-f5cebf6b57c2
estimate_minutes: 2
writes: []
steps:
  - id: 01a2b1d5-c895-731b-8e3b-b1c4e49c72b2
    place: 1
    precondition: The list of places is there, in `data/places.csv`.
    action: Run the program that prints each pair of places that lie within 50 metres of each other.
    script: example/scripts/pairs.ts
    command: node scripts/pairs.ts data/places.csv
    expected: Each pair stands on a line, with both names and both addresses.
    evidence: The number of lines.
  - id: 01a2b1d5-c895-7400-896b-cc8a79291bc1
    place: 2
    precondition: The pairs are printed.
    action: Give each pair one of two marks, `one place` or `two places`.
    recognises: Two names for one place. The address is the same, and one name is a shorter form or another spelling of the other. Any other pair is `two places`.
    at_most: 40
    expected: Each pair has one mark, and none has two.
    evidence: The pairs with their marks.
criteria:
  - id: 01a2b1d5-c895-7435-8bb6-6012d18fbf77
    text: Each pair that the program prints has one of the two marks.
    proofs:
      - id: 01a2b1d5-c895-7576-84e8-1567c49f2001
        kind: tool
        shows: The number of marked pairs is the number of lines that the program prints.
        runs: example/scripts/pairs.ts
        command: node scripts/pairs.ts data/places.csv --count
documents:
  - id: 01a2b3d3-f79f-7ed1-8470-4362de5b2d19
    path: example/data/places.csv
---

# Find which places are listed twice

Many people add to the open list of places, so one place may stand in it twice, under two names. The map would then show it twice. A program finds the places that lie close together, and somebody has to look at each pair.

## Who gains

- The agent who works out the reach gives each place once.
