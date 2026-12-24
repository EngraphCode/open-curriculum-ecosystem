---
id: 42c102da-32d5-4a59-8f72-93edf1222f7a
type: JobCard
title: Find the packet notes that speak of soil in other words
themes:
  - catalogue
serves: 613eff72-6630-4ad6-b00a-1a1110db64ee
kind: new work
reads_only: true
called_by: Implementer
tier: light
steps:
  - precondition: The folder `packets/` holds the notes of the packets, and `words/soil-and-light.txt` holds the list of words.
    action: Run the script over `packets/`, and keep what it prints.
    expected: One line for each note that has none of the words for soil, with its file and line.
    evidence: The whole print of the script, and its exit code.
  - precondition: The script ended with exit code 0.
    action: Read each note that it printed, and say which soil the note speaks of, in a word from the list, or that it speaks of none.
    expected: Each note has one word from the list, or the word "none".
    evidence: For each note, its file and line, the words in it that speak of soil, and the word chosen.
scripted_part:
  script: words/notes-without-a-soil.sh
  match: the text of each note that has none of the words for soil
  place: the file of the note and the number of its line
---

# Find the packet notes that speak of soil in other words

This plan is invented, to try the rules that every plan is held to.

## Why it is not a script

A note may say "never let it dry out" or "it did well in the bed by the river", and mean a soil without naming one. Which
soil is meant has to be judged from the whole sentence.
