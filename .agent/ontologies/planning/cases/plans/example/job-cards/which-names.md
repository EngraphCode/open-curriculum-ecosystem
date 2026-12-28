---
id: 01a2b929-0c4e-771c-82c0-3172a0bebaa2
version: 01a2b929-0c4e-771c-82c0-3172a0bebaa2
type: JobCard
title: Find which tools have two names
serves:
  - id: 01a2b000-0000-7000-8000-000000000048
    plan: 01a2b000-0000-7000-8000-000000000025
estimate_minutes: 2
writes: []
steps:
  - id: 01a2b000-0000-7000-8000-000000000049
    place: 1
    precondition: The list of tools is there.
    action: Run the program that prints the names in pairs.
    script: example/scripts/pairs.ts
    command: node scripts/pairs.ts
    expected: Each pair stands on a line.
    evidence: The number of lines.
  - id: 01a2b000-0000-7000-8000-00000000004a
    place: 2
    precondition: The pairs are printed.
    action: Mark each pair that names one tool.
    recognises: Two names for one tool.
    at_most: 12
    expected: Each pair has a mark or none.
    evidence: The marked pairs.
criteria:
  - id: 01a2b000-0000-7000-8000-00000000004b
    text: Each pair is judged.
    proofs:
      - id: 01a2b000-0000-7000-8000-00000000004c
        kind: tool
        shows: The number of judged pairs is the number of pairs.
        runs: example/scripts/pairs.ts
        command: node scripts/pairs.ts --count shelf
---

# Find which tools have two names

One tool has two names. The list then holds it twice. Somebody has to look at each pair.

## Why

Two entries in the list may be one tool, and no program can tell.

## Who gains

- **The one who writes the list**
  - **When:** They have two names before them, and do not know whether it is one tool.
  - **Value:** Write each tool down once.
  - **Happened:** The list of last spring held one drill twice.

## Impact

Households trust the list, since what it says is on the shelf.
