**File: `.agent/plans/tiers/job-cards/find-broken-notes.md`**

```markdown
---
id: new
type: JobCard
title: Find the notes that call a tool broken
version:
serves:
  id: new
  plan: 01a2b413-7992-76a6-820a-e1f906723849
estimate_minutes: 1
writes:
  - tool-library/docs/desk/broken.csv
steps:
  - id: new
    place: 1
    precondition: The file docs/desk/notes.md is there.
    action: Run the command, and count the numbered notes. If they are not exactly six, numbered 1 to 6, stop and report.
    command: cat docs/desk/notes.md
    expected: Six notes are in view, numbered 1 to 6. No file has changed.
    evidence: The number of notes.
  - id: new
    place: 2
    precondition: Step 1 found exactly six notes, numbered 1 to 6.
    action: >-
      Give each note one answer, in the order of the notes: yes if it calls a tool broken, and no if it does not.
      A tool is broken when the note says that a part of it is damaged or gone, or that it does not work as it should, even if it still runs.
      A case or a cover that only goes with a tool is no part of it.
      Made-up example of yes: "The lawn mower cuts, but its handle is cracked."
      Made-up example of no: "The hedge trimmer came back without its cover."
      If these words do not settle a note, stop, write no file, and report its number.
    recognises: A note that says, in whatever words, that a tool is broken.
    at_most: 6
    expected: Each of the six notes has one answer, yes or no. No file has changed.
    evidence: "Six lines in the order of the notes, and nothing else. Each has the number, the answer and the whole note, with a comma and a space between them, such as: 7, yes, The lawn mower cuts, but its handle is cracked."
  - id: new
    place: 3
    precondition: Step 2 gave six answers, and there is no file docs/desk/broken.csv.
    action: >-
      Write docs/desk/broken.csv with six lines, in the order of the notes.
      Each line is the number of the note, a comma, and yes or no in small letters, such as 7,yes for a note 7.
      Put in no heading, space, quotation mark, empty line or other text. End the last line with a line break. Then run the command.
    command: cat docs/desk/broken.csv
    expected: The file holds the six answers of step 2, and no other file has changed.
    evidence: The six lines that the command printed.
criteria:
  - id: new
    text: The file has exactly one line for each of the six notes, in their order.
    proofs:
      - id: new
        kind: tool
        shows: The command prints 1,2,3,4,5,6 and ends without an error.
        command: cut -d , -f 1 docs/desk/broken.csv | paste -s -d , - | grep -F -x 1,2,3,4,5,6
  - id: new
    text: Each line gives yes or no after the number, and nothing more.
    proofs:
      - id: new
        kind: tool
        shows: The command prints 6 and ends without an error.
        command: cut -d , -f 2- docs/desk/broken.csv | grep -c -F -x -e yes -e no | grep -F -x 6
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Find the notes that call a tool broken

Each of the six notes that the helpers left at the desk gets one answer: whether it calls a tool broken. An agent reads the notes one by one, by one rule with two made-up examples, and the answers go into a small file, one line a note.

## Why

The helpers write in their own words, and seldom say "broken". No program can tell from such notes which tools are unfit, so what the helpers know stays at the desk.

## Who gains

- **The Implementer who makes the list mark broken tools**
  - **When:** They have to mark tools from notes that are written in free words.
  - **Value:** Build the marks on a plain yes or no for each note.
  - **Not yet:** The work plan has the list read this file as its next step.

## Impact

What the helpers saw at the desk reaches members before they set out, and fewer of them carry home a tool that fails.
```

- **Before the first run:** stamp and check the card with `pnpm agent-tools:plans --stamp`, then `pnpm agent-tools:plans`; I ran nothing. Someone other than me must also answer the five job-card questions in `special-cases.md`.
- **My rule for "broken":** a damaged or missing part counts even if the tool still runs, so the sander with the bare cable should be `yes`. A missing case does not count, so the spirit level should be `no`.
- **What the proofs miss:** they check only the file's form, so read the answers from step 2 against the notes. If the notes are no longer exactly 1 to 6, the card stops and needs replacing.
- **Gap for the next step:** `broken.csv` holds note numbers, not tool names, so the work plan must say how `fit.ts` gets from a note to its tool before that part starts.
- **Requests:** the card answers part of `…7c02…` (go through the notes); telling members is left to the list. `…7101…` was replaced by it, and `…723d…` (opening hours) is open but outside this work.
