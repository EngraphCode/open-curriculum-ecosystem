**File: `.agent/plans/tiers/job-cards/mark-broken-notes.md`**

```markdown
---
id: new
type: JobCard
title: Each desk note is marked yes or no for a broken tool
version:
serves:
  id: new
  plan: 01a2b413-7992-76a6-820a-e1f906723849
estimate_minutes: 2
writes:
  - tool-library/docs/desk/broken.csv
steps:
  - id: new
    place: 1
    precondition: The file docs/desk/notes.md holds exactly six notes, numbered 1 to 6, and docs/desk/broken.csv does not exist.
    action: >-
      Read docs/desk/notes.md. Give each note one answer, yes or no, by what the note itself says.
      Answer yes where it says that a tool has a fault or damage, or lacks a part that it needs to work or to be safe,
      even if the tool still runs and the word "broken" is not used.
      Answer no to every other note. A missing case, bag or sheet of instructions is no fault of the tool.
      Made-up example of yes: "The bench vice still closes, but its handle is cracked through."
      Made-up example of no: "The heat gun was lent without its sheet of instructions."
    recognises: A note that says, in whatever words, that a tool is broken.
    at_most: 6
    expected: Each of the six notes has exactly one answer, yes or no.
    evidence: >-
      Six lines and nothing else, in the order of the notes. Each line is the number of the note, then " | ",
      then yes or no, then " | ", then the whole note, word for word, without its number.
  - id: new
    place: 2
    precondition: Each of the six notes has exactly one answer from step 1.
    action: >-
      Write docs/desk/broken.csv with six lines, in the order of the notes, from 1 to 6.
      Each line is the number of the note, a comma, then yes or no in small letters, and ends with a line break.
      Write no heading, no space, no empty line and no words of the note.
    expected: The file docs/desk/broken.csv holds the six answers of step 1 and nothing else.
    evidence: The whole text of docs/desk/broken.csv.
  - id: new
    place: 3
    precondition: The file docs/desk/broken.csv has been written by step 2.
    action: Run the command once. If it fails, change nothing, and report what it printed.
    command: node -e 'require("node:assert").equal(require("node:fs").readFileSync("docs/desk/broken.csv", "utf8").replace(/,(yes|no)\n/g, ";"), "1;2;3;4;5;6;")'
    expected: The command ends with exit code 0 and prints nothing.
    evidence: The exit code of the command, then whatever it printed.
criteria:
  - id: new
    text: The file docs/desk/broken.csv has one line for each of the six notes, in their order, with its number and then yes or no.
    proofs:
      - id: new
        kind: tool
        shows: >-
          The command reads the file and ends with exit code 0. It fails if a line is missing, added, doubled or out of order,
          or if an answer is anything but yes or no.
        command: node -e 'require("node:assert").equal(require("node:fs").readFileSync("docs/desk/broken.csv", "utf8").replace(/,(yes|no)\n/g, ";"), "1;2;3;4;5;6;")'
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Each desk note is marked yes or no for a broken tool

The six notes that the helpers left at the desk will each have an answer: does this note say that a tool is broken? A runner reads the notes one by one, answers by the rule in the first step, and writes the answers to a small file, one line a note. A command then checks the form of that file. The runner also returns each note beside its answer, so that somebody can read whether the answers are right.

## Why

The helpers write in their own words, and often describe a fault without calling the tool broken. No program can pick those notes out reliably, so what the helpers know stays at the desk.

## Who gains

- **The Implementer who makes the list show the marks**
  - **When:** They come to the part of the work plan where the list reads the answers.
  - **Value:** Build on answers in one fixed form, without interpreting the notes in code.
  - **Not yet:** The work plan has the list read these answers, and the file for them does not exist.

## Impact

Our own reading: a fault that a helper has noted can reach members before they set out, and fewer of them carry home a tool that does not work. Last month four did.
```

1. **Before saving and running:** run `pnpm agent-tools:plans --stamp` to fill in the ids and version, then the plans check; I ran neither, nor the card's `node` command. Somebody other than me must also answer the card's five questions.
2. **Possible block:** the delivery plan is `live` but links to no signed list of objectives. If the owner has not signed one, no work may start, this card included.
3. **My reading of "broken":** any fault or damage counts, even if the tool still runs, so the sander with the bare cable should be `yes`; the spirit level without its case should be `no`.
4. **What the proof misses:** it checks only the form of `broken.csv`, so read the six answers against the notes. The card stops if there are no longer exactly six notes.
5. **The owner's request of 3 December:** the card covers going through the notes; showing members the result is left to the work plan, which does not yet name that request.
