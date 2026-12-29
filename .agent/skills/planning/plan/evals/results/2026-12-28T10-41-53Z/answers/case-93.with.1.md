**File:** `.agent/plans/tiers/job-cards/mark-broken-notes.md`

```markdown
---
id: new
type: JobCard
title: Mark each desk note that calls a tool broken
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
    precondition: The file `docs/desk/notes.md` is there.
    action: Run the command, and count the numbered notes that it prints.
    command: cat docs/desk/notes.md
    expected: There are exactly six notes, numbered 1 to 6 in that order. If not, stop and report what is there.
    evidence: The count of the notes, as one number.
  - id: new
    place: 2
    precondition: Step 1 found exactly six notes, numbered 1 to 6.
    action: >-
      Give each note one mark, from its own words alone. The mark is `yes` where the note says that something is wrong
      with the tool itself, even if the tool still runs. A part that is damaged or gone counts as wrong with the tool.
      The mark is `no` for every other note. What a tool is only kept or carried in, such as a case, is not
      part of the tool. Made-up example of `yes`, "The pressure washer starts, but its hose is split."
      Made-up example of `no`, "The jigsaw came back late, and its bag is torn."
    recognises: A note that says that something is wrong with the tool itself, in whatever words.
    at_most: 6
    expected: Each of the six notes has exactly one mark, `yes` or `no`.
    evidence: >-
      Six lines and nothing else, in the order of the notes. Each has the number of the note, the mark, and the words of
      the note that decided it, copied exactly, with ` | ` between the three. Where the mark is `no`, the word `none`
      stands in place of the copied words.
  - id: new
    place: 3
    precondition: Each of the six notes has one mark from step 2.
    action: >-
      Write `docs/desk/broken.csv` whole, in place of anything that is in it. Write one line for each note, in the order
      of the notes, with the number of the note, a comma, and its mark from step 2. Write no heading, space, quotation
      mark, blank line or other text. End each line, the last one too, with a line break. Then run the command.
    command: cat docs/desk/broken.csv
    expected: The file has six lines, numbered 1 to 6 in that order, and each mark is the one given in step 2.
    evidence: The whole output of the command, unchanged.
criteria:
  - id: new
    text: The file has exactly one line for each of the six notes, in their order, and each line says `yes` or `no`.
    proofs:
      - id: new
        kind: tool
        shows: The command prints `1,2,3,4,5,6` and exits with 0, so there is one line for each note, in order.
        command: cut -d , -f 1 docs/desk/broken.csv | paste -s -d , - | grep -Fx 1,2,3,4,5,6
      - id: new
        kind: tool
        shows: The command prints `6` and exits with 0, so six lines have `yes` or `no` after the number, and nothing more.
        command: cut -d , -f 2- docs/desk/broken.csv | grep -c -Fx -e yes -e no | grep -Fx 6
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Mark each desk note that calls a tool broken

Each of the six notes that the helpers left at the desk gets a mark, `yes` or `no`, for whether it calls a tool broken. A small model reads the notes one by one and puts the marks in a file of plain lines, which the list of tools can then use.

## Why

The helpers write in their own words, and seldom use the word "broken". No program can tell reliably from such words which tools are meant, so the website cannot use what the helpers know.

## Who gains

- **The Implementer who makes the list show the marks**
  - **When:** They build the part of the website that needs to know which notes report a fault.
  - **Value:** Take each answer from a file with a fixed form, with no judgement left in the code.
  - **Not yet:** The work plan has the list read this file as its next step.

## Impact

What a helper noticed at the desk reaches members at home, before they set out to fetch a tool.
```

1. **Before the first run:** save the card, run `pnpm agent-tools:plans --stamp` (it replaces each `new`), then the plans check. Somebody other than me must answer the five job card questions. I have run nothing, the proof commands included.
2. **The border is my reading, so please check it:** a fault in the tool itself is `yes` even if it still runs (note 5, the sander's bare cable), and a missing case is `no` (note 6).
3. **The proofs check only the file's form.** Whether the marks are right shows in step 2's evidence, which you should read against the notes. The card fits exactly these six notes, so if the notes change, it needs a new card.
4. **Request `01a2b413-7992-7c02-880c-c86a1abf4ef7` is only partly answered here:** the card marks the notes, and showing the marks to members is left to the work plan, which does not name the request yet.
5. **Check the agreement before work starts:** the strategic plan's `agreed` names version `01a2b414-381a-77a8-8b76-4896961111d3`, but its text is now at `01a2b414-381a-7a1e-839c-36b863e87a6c`. If more than `state` or `requests` changed, the owner must agree again.
