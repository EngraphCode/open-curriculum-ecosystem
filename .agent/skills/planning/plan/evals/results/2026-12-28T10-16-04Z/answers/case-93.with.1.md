File: `.agent/plans/tiers/job-cards/mark-broken-tools.md`

```markdown
---
id: new
type: JobCard
title: Say which notes call a tool broken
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
    precondition: The file docs/desk/notes.md holds exactly six notes, numbered 1 to 6.
    action: "Read docs/desk/notes.md and give each note one mark, `yes` or `no`, from its words alone. Mark it `yes` where the answer to the question under `recognises` is yes, and `no` in every other case. A made-up example of `yes`: `The hedge trimmer still cuts, but its guard is cracked.` A made-up example of `no`: `The long level came back without its bag.` The bag is missing, but nothing is wrong with the tool."
    recognises: "Does the note say, in whatever words, that a tool is damaged, does not work as it should, or is dangerous to use, even if it still runs?"
    at_most: 6
    expected: Each of the six notes has exactly one mark, and no file has changed.
    evidence: "Six lines and nothing else, in the order of the notes. Each has the number of the note, a comma, the mark, a comma, and the words of the note that decided it, copied exactly. For a `no`, copy the whole note."
  - id: new
    place: 2
    precondition: Each of the six notes has exactly one mark from step 1.
    action: "Write docs/desk/broken.csv, in place of anything it holds. Write one line for each note, in the order 1 to 6: its number, a comma, then `yes` or `no` in lower case. Put in no heading, space, quotation mark, empty line or other text. End each line, the last one too, with a line feed."
    expected: The file docs/desk/broken.csv holds six lines, one for each note, with the marks from step 1.
    evidence: The whole text of docs/desk/broken.csv, and nothing else.
criteria:
  - id: new
    text: The file has one line for each of the six notes, in their order, and each line holds the number of the note and yes or no.
    proofs:
      - id: new
        kind: tool
        shows: "It prints `1,2,3,4,5,6` and exits with 0: the file has one line for each note, in order."
        command: cut -d , -f 1 docs/desk/broken.csv | paste -s -d , - | grep -x -F 1,2,3,4,5,6
      - id: new
        kind: tool
        shows: "It prints `6` and exits with 0: all six lines are a number, a comma, and yes or no, with nothing more."
        command: grep -c -x -F -e 1,yes -e 1,no -e 2,yes -e 2,no -e 3,yes -e 3,no -e 4,yes -e 4,no -e 5,yes -e 5,no -e 6,yes -e 6,no docs/desk/broken.csv | grep -x -F 6
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Say which notes call a tool broken

Each of the six notes from the desk gets a plain yes or no: does it call a tool broken? A small model reads the notes, judges each by one question, and puts the answers in a short file, one line a note. Two commands then show that no note was left out and that every line has the agreed form.

## Why

Helpers write in their own words, and seldom use the word "broken". No program can tell reliably from such words which tools are meant.

## Who gains

- **The Implementer who makes the list show the marks**
  - **When:** They build the marks, and have only free text to take them from.
  - **Value:** Read a settled answer for each note in code, with no judgement left to make.
  - **Not yet:** The work plan has the list read this file as its next step.

## Impact

What the helpers saw at the desk reaches members before they set out, so fewer of them carry home a tool that fails.
```

- **Before the first run:** run `pnpm agent-tools:plans --stamp`, then the plans check. I ran neither, nor the proofs. Somebody other than me must also answer the five job-card questions.
- **Check the agreement first:** the strategic plan's `agreed` names version `…77a8-8b76-4896961111d3`, but its text is now `…7a1e-839c-36b863e87a6c`. If more than its `state` or `requests` changed, the owner must agree again before work starts.
- **My reading of "broken":** damaged, not working properly or dangerous, even if the tool still runs. A missing case does not count. This decides borderline notes such as 5 (bare cable) and 6 (no case).
- **What the proofs miss:** they check the file's form, not whether each mark is right, so read step 1's evidence against the notes. The card fits today's six notes only; if any are added, it needs replacing.
- **The owner's request** (`…7c02-880c-c86a1abf4ef7`) is only partly met: the card marks notes by number. Naming the tools and showing them in the list is left to the work plan, which does not name the request yet.
