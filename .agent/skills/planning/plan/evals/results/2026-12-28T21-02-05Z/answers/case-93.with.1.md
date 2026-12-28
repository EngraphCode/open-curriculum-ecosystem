File: `.agent/plans/tiers/job-cards/mark-broken-tool-notes.md`

```markdown
---
id: new
type: JobCard
title: Mark the notes that tell of a broken tool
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
    precondition: "`docs/desk/notes.md` is there, and `docs/desk/broken.csv` is not."
    action: "Read `docs/desk/notes.md`. Each line that begins with a number and a full stop is one note. Give each note one mark, `yes` or `no`, in the order of the file. Change nothing in the notes."
    recognises: "A note that tells of a tool that is broken now, in whatever words. A tool is broken when a part of the tool itself is damaged, gone or unsafe, or when it does not work as it should, even if it still runs. 'The lawnmower starts, but the guard over its blade is cracked' is marked yes. 'The heat gun came back caked in old paint, and it works' is marked no, since dirt is no damage. A note that only tells of a loan, a return, a wish to borrow, or a thing kept beside the tool, such as its bag, is marked no."
    at_most: 20
    expected: Each note has exactly one mark, and no file has changed.
    evidence: "One line for each note, in the order of the file: its number, a space, `yes` or `no`, a space, and the whole words of the note as they stand. No reason, heading or other remark."
  - id: new
    place: 2
    precondition: Each note has exactly one mark from step 1.
    action: "Write `docs/desk/broken.csv` with one line for each note, in the order of the notes: its number, a comma, and its mark from step 1, in lower case. Put no space, quotation mark, heading or empty line in the file. End each line, the last one too, with a line break. A line looks like this: 57,no"
    expected: "`docs/desk/broken.csv` holds as many lines as there are notes, and no other file has changed."
    evidence: "The whole text of `docs/desk/broken.csv` as it stands, and nothing else."
criteria:
  - id: new
    text: Each note at the desk has one line in the file of marks, in the order of the notes, with its number and yes or no.
    proofs:
      - id: new
        kind: tool
        shows: The numbers in the file of marks are those of the notes, each once and in the same order, and each has yes or no after it. A note left out, a line too many or any other mark makes the command fail.
        command: node -e 'const [notes, made] = process.argv.slice(1).map((path) => require("node:fs").readFileSync(path, "utf8")); const numbers = notes.match(/^[0-9]+(?=[.] )/gm); require("node:assert").strictEqual(made.replace(/,(yes|no)\n/g, " marked\n"), numbers.map((number) => number + " marked\n").join("")); console.log(numbers.length + " notes, each with one mark")' docs/desk/notes.md docs/desk/broken.csv
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Mark the notes that tell of a broken tool

Every note from the desk gets a yes or a no: does it tell of a tool that is broken? A small model reads the notes one by one, marks each, and writes the marks to a small file, one line a note. A command then compares the numbers in that file with those of the notes. Whether each mark is right is seen by whoever called the card, who reads the marks beside the words of the notes.

## Why

Our own reading: the helpers write in their own words, and seldom use the word "broken". A program that searched for that word would pass over a tool that smokes or jams, and it would stay on loan.

## Who gains

- **The Implementer who makes the list show the marks**
  - **When:** They come to the part of the job where the list needs to know which notes count.
  - **Value:** Build on a plain yes or no for each note, without reading meaning into free text in code.
  - **Not yet:** The work plan has the list read this file as its very next step.

## Impact

Our own reading: a fault that a helper has described in passing is no longer overlooked, and anybody can hold a mark against the note it came from.
```

1. **Before the first run:** stamp the card (`pnpm agent-tools:plans --stamp`) and check it. Someone other than me must then answer the five job-card questions. I have run nothing, the proof command included.
2. **Possible block:** the delivery plan is `live` but points to no list of objectives signed by the owner, and work may not start without one. The strategic plan's `agreed` version also differs from its current one, so check that the yes still covers the text.
3. **My reading of "broken":** it includes a tool that still runs but is damaged or unsafe, so note 5 (the sander's bare cable) should get `yes`. A missing case, as in note 6, gets `no`. If the owner means something else, replace the card.
4. **Request `…4ef7` is answered only in part:** the card marks the notes. Telling members, so that nobody carries a broken tool home, is left to the rest of the work plan.
5. **Gap for the next step:** `broken.csv` holds note numbers, not tool names, so the work plan must still say how the list matches a note to its tool. The proof checks only the file's form, so compare the marks with the notes yourself.
