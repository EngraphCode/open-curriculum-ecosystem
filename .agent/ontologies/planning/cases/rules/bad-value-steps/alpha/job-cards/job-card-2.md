---
id: a7791e52-961a-430f-8a6f-95cf71e0fc9a
type: JobCard
title: Count the packets in a drawer
themes:
  - catalogue
serves: 613eff72-6630-4ad6-b00a-1a1110db64ee
kind: maintenance
upkeep:
  changed_outside: The maker of the packets changed how they are folded
writes:
  - repository: alpha
    path: counts/drawers.txt
called_by: Implementer
tier: light
steps: Read each line that the script marks
scripted_part:
  script: mark-pairs.ts
  match: each line that may be a pair
  place: the file and the line
replaces: 638a2c7d-6a00-4152-8a88-3e13e867cc93
---

## Why it is not a script

Whether a line describes one packet or a pair has to be read from its words.

## Generated

<!-- generated:start -->

- It replaces the card for counting by hand

<!-- generated:end -->
