---
id: 4b4f5229-89fb-41df-91ee-be7da4bc3c71
type: JobCard
title: Take out the notes on drawers that are gone
themes:
  - catalogue
serves: e3c81d8b-c7a9-4258-b159-28e15e440555
kind: maintenance
upkeep:
  unused: The notes on the drawers that were taken away when the longer trays came, which are of no use to anybody now
writes:
  - repository: alpha
    path: drawers/notes.txt
called_by: Implementer
tier: light
steps:
  - precondition: The list of the drawers that are there now is in `drawers/tray-sizes.txt`.
    action: Run the script over `drawers/notes.txt`, and keep what it prints.
    expected: One line for each note that names a drawer which is not on the list.
    evidence: The whole print of the script, and its exit code.
  - precondition: The script ended with exit code 0.
    action: Read each note that it printed, and take it out if it speaks only of a drawer that is gone.
    expected: Each note that is left says something of a drawer that is there, or of its packets.
    evidence: Each note that was taken out, whole, and each that was left, with the words that kept it.
scripted_part:
  script: drawers/notes-on-no-drawer.sh
  match: each note that names a drawer which is not on the list
  place: the number of the note's line
---

# Take out the notes on drawers that are gone

The notes on drawers that the library no longer has will be taken out. A volunteer who looks for a packet still finds them, and
goes to a drawer that is not there. A script finds each note that names such a drawer, and the agent reads it and takes it out,
unless it also says where the packets went.

## Why it is not a script

A note on a drawer that is gone may also say where its packets are now. Whether it does has to be read from its words.
