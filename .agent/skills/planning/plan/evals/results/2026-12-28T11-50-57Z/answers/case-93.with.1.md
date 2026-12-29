**`.agent/plans/tiers/job-cards/mark-broken-notes.md`**

```markdown
---
id: new
type: JobCard
title: Mark each desk note that tells of a broken tool
version: new
serves:
  id: new
  plan: 01a2b413-7992-76a6-820a-e1f906723849
estimate_minutes: 2
writes:
  - tool-library/docs/desk/broken.csv
steps:
  - id: new
    place: 1
    precondition: The file docs/desk/notes.md holds exactly six notes, numbered 1 to 6.
    action: >-
      Read docs/desk/notes.md. Give each note one mark, `yes` or `no`, by its own words alone.
      Mark `yes` where the note tells of damage to a tool itself or a fault in it, even if the tool still works or the word "broken" is not there.
      Mark `no` for every other note. A case, a cover or a bag is not the tool itself, so one that is missing gives `no`.
      A made-up example of `yes`: "The mower still cuts, but its handle is split."
      A made-up example of `no`: "The wheelbarrow came back a day late, without its cover."
    recognises: A note that tells of damage to a tool itself or a fault in it, in whatever words.
    at_most: 6
    expected: Each of the six notes has one mark, `yes` or `no`, and no file has changed.
    evidence: >-
      Six lines, in the order of the notes, and nothing else. Each line holds the number of the note, its mark and the whole text of the note,
      with ` | ` between them. A made-up line: `9 | yes | The mower still cuts, but its handle is split.`
  - id: new
    place: 2
    precondition: Step 1 gave each of the six notes one mark.
    action: >-
      Write docs/desk/broken.csv whole, in place of anything that it held. Write one line for each note, in the order of the notes:
      its number, a comma, then its mark from step 1, in lower case. End each line, the last one too, with a line break.
      Write no heading, space, quotation mark, empty line or text of a note. A made-up line: `9,yes`
    expected: The file docs/desk/broken.csv holds six lines, numbered 1 to 6 in order, with the marks from step 1.
    evidence: The whole text of docs/desk/broken.csv, and nothing else.
  - id: new
    place: 3
    precondition: Step 2 has written docs/desk/broken.csv.
    action: Run the command as it stands. If it fails, change nothing more, and report.
    command: node -e 'require("node:assert").strictEqual(require("node:fs").readFileSync("docs/desk/broken.csv", "utf8").replaceAll(",yes\n", ";").replaceAll(",no\n", ";"), "1;2;3;4;5;6;")'
    expected: The command ends with exit code 0 and prints nothing.
    evidence: The exit code of the command, then all that it printed, or `nothing`.
criteria:
  - id: new
    text: The file docs/desk/broken.csv answers `yes` or `no` once for each of the six notes, in their order, in the agreed form.
    proofs:
      - id: new
        kind: tool
        shows: Exit code 0, which the command gives only if the file holds the lines 1 to 6 in order, each with `yes` or `no`, and nothing else.
        command: node -e 'require("node:assert").strictEqual(require("node:fs").readFileSync("docs/desk/broken.csv", "utf8").replaceAll(",yes\n", ";").replaceAll(",no\n", ";"), "1;2;3;4;5;6;")'
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Mark each desk note that tells of a broken tool

Each of the six notes that the helpers left at the desk gets one answer: whether it tells of a broken tool. A runner reads the notes, marks each one by a single rule, and writes the marks to a small file in a fixed form. A command then checks that form.

## Why

The helpers write in free words, and often tell of a fault without calling the tool broken. No program can tell such a note from one about a booking or a return, so what they know does not reach the list.

## Who gains

- **The Implementer of the work plan that this card serves**
  - **When:** They make the list show which tools are not fit to lend, and need the helpers' notes in a form that code can read.
  - **Value:** Build the marks in the list on a settled answer for each note, without judging the notes themselves.
  - **Not yet:** The work plan has the list read this file as its next step.

## Impact

Our own reading: a fault that a helper took the trouble to write down counts when tools are lent, and is not lost at the desk.
```

1. **Don't run it yet:** the delivery plan points to no signed list of objectives, and the strategic plan's `agreed` names a different `version` from its present text. Check both with the owner.
2. **My reading of "broken":** any damage or fault in the tool itself, even if it still works. The sander with the bare cable (5) should be `yes`, and the spirit level without its case (6) `no`. If you disagree, change the rule before the run.
3. **Before the first run:** nothing has been run or checked. Save the file, run `pnpm agent-tools:plans --stamp`, then the plans check, and have someone else answer the card's five questions. The command tests only the file's form, so read the marks against the notes yourself.
4. **Request `01a2b413-7992-7c02-880c-c86a1abf4ef7` is only partly answered:** the card marks the notes, but telling members through the list is left to the work plan, which doesn't name the request. The file also gives note numbers, not tool names, so the list must still match each note to its tool.
5. **It fits today's six notes only:** if one is added or removed, the run stops and a new card is needed.
