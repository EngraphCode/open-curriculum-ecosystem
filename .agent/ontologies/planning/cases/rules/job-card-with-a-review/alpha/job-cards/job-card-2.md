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
steps:
  - precondition: The list of the drawer exists
    action: Read each line that the script marks
    expected: Each line is one packet or a pair
    evidence: The marked lines, with one word for each
  - precondition: Every marked line has its word
    action: Write the count of the drawer
    expected: One new line in the file of counts
    evidence: The new line
scripted_part:
  script: mark-pairs.ts
  match: each line that may be a pair
  place: the file and the line
replaces: 638a2c7d-6a00-4152-8a88-3e13e867cc93
reviews:
  - perspective: built as stated
    reviewer: Reviewer
    moment: at the end
---

# Count the packets in a drawer

This plan is invented, to try the rules that every plan is held to.

## Why it is not a script

Whether a line describes one packet or a pair has to be read from its words.
