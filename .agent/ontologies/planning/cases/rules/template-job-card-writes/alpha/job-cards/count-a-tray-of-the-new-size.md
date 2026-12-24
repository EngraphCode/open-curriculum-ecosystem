---
id: d086998f-7cfa-42ea-9005-6a3439b07558
type: JobCard
title: Count the packets in a tray of the new size
themes:
  - catalogue
serves: e3c81d8b-c7a9-4258-b159-28e15e440555
kind: maintenance
upkeep:
  changed_outside: The maker of the seed trays made them longer, so a tray now holds two rows of packets and not one
writes:
  - repository: alpha
    path: counts/trays.txt
called_by: Implementer
tier: light
steps:
  - precondition: The list of the tray is in `trays/`, with a line for each packet as it was read from its label.
    action: Run the script over the list, and keep what it prints.
    expected: One line for each label that stands twice, once in each row.
    evidence: The whole print of the script, and its exit code.
  - precondition: The script ended with exit code 0.
    action: For each label that stands twice, say from its words whether it is one packet read twice, or two.
    expected: Each such label has the word "one" or the word "two".
    evidence: For each label, its two lines in the list, and the word chosen.
  - precondition: Every label that stands twice has its word.
    action: Write the count of the tray in `counts/trays.txt`.
    expected: One new line, with the number of the tray and its count.
    evidence: The new line.
scripted_part:
  script: trays/labels-that-stand-twice.sh
  match: each label that stands in both rows
  place: the number of its line in the list, for each row
replaces: a7791e52-961a-430f-8a6f-95cf71e0fc9a
---

# Count the packets in a tray of the new size

An agent will count the packets in one tray of the new size, and write the count down. The new trays hold two rows, and a packet
that lies across both is read twice, so the count that served the older trays now comes out too high. A script finds each label
that stands in both rows, the agent says whether it is one packet or two, and then writes the count. It is
used in place of the card that counted by the drawer.

## Why it is not a script

Two packets of the same bean can lie side by side, and one packet can lie across the rows. The words written on the label by hand,
such as "half left", tell which it is.
