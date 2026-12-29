Save this as `.agent/plans/tiers/job-cards/mark-broken-notes.md`:

```markdown
---
id: new
type: JobCard
title: Each note at the desk is marked as calling a tool broken or not
version: new
serves:
  id: new
  plan: 01a2b413-7992-76a6-820a-e1f906723849
estimate_minutes: 1
writes:
  - tool-library/docs/desk/broken.csv
steps:
  - id: new
    place: 1
    precondition: >-
      `docs/desk/notes.md` holds six notes, numbered 1 to 6, and `docs/desk/broken.csv` does not exist.
    action: >-
      Read `docs/desk/notes.md`. Give each note one mark, `yes` where it is a note of the kind to be recognised, and `no` where it is not.
      Go by what the note says, and not by what might also be true.
      A made-up example of `yes`: "The lawn mower starts, but its blade guard is cracked." The mower itself is damaged, though it still starts.
      A made-up example of `no`: "The pressure washer came back without its bag." Only a thing kept with the washer is missing.
    recognises: A note that says that the tool itself is damaged or faulty, in whatever words.
    at_most: 6
    expected: Each of the six notes has exactly one mark, and no file has changed.
    evidence: >-
      Six lines and nothing else, in the order of the notes. Each has the note's number, a comma, its mark, a comma,
      and the words of the note that decided the mark, copied exactly, in double quotes.
  - id: new
    place: 2
    precondition: Each of the six notes has exactly one mark from step 1.
    action: >-
      Create `docs/desk/broken.csv` with six lines, in the order of the notes. Each line is the note's number, a comma, and its mark
      from step 1 in small letters. Put in no heading, space, quotation mark, empty line or word of the note.
    expected: "`docs/desk/broken.csv` holds the six marks of step 1, one line a note, and no other file has changed."
    evidence: The whole text of `docs/desk/broken.csv`, and nothing else.
criteria:
  - id: new
    text: The file of answers has one line for each of the six notes, in their order, with the note's number and then yes or no.
    proofs:
      - id: new
        kind: tool
        shows: The command ends with exit code 0. A line that is missing, added, out of order or in another form makes it end with 1.
        command: >-
          awk -F, 'NF != 2 || $1 "" != NR "" || ($2 != "yes" && $2 != "no") { bad = 1 } END { exit (bad || NR != 6) }' docs/desk/broken.csv
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Each note at the desk is marked as calling a tool broken or not

A small file will say, for each of the six notes that the helpers left at the desk, whether the note calls a tool broken. An agent reads each note once, gives it one of two marks, and then writes the marks down by the number of the note. The notes themselves stay as they are.

## Why

Last month four members carried a broken tool home. The helpers write of faults in their own words, often without the word "broken", so a search for that word would miss them.

## Who gains

- **The agent who makes the list show the marks**
  - **When:** Their code needs a plain answer for each note, and the notes are free text.
  - **Value:** Read the answers from a file, with no judging of sentences in the code.
  - **Not yet:** The work plan has the list read this file as its next step.

## Impact

Our own reading: a fault that a helper described in any words can reach the members who choose from the list, and fewer of them make a wasted walk.
```

- **Do not run it yet:** the delivery plan is `live` but links to no list of objectives signed by the owner, and no work may start without one. The strategic plan's `agreed` also names a different version from its current one, so check what changed.
- **Before the first run:** run `pnpm agent-tools:plans --stamp` to fill in each `new`, then the plans command. I have run neither these nor the proof. Somebody else must also answer the five questions for job cards.
- **My reading of "broken":** the tool itself is damaged or faulty, even if it still runs. A missing case or bag does not count; correct the card if the helpers mean otherwise.
- **The proof checks only the form of the file:** somebody must compare the six marks with the notes, using the words quoted in step 1. If a note is added first, the run stops.
- **Owner's request of 3 December (`…7c02…`):** the card only sorts the notes. Telling people which tools are meant is left to the work plan, which does not name that request. `broken.csv` holds note numbers and no tool names, so the work plan must also say how a note is matched to a tool.
