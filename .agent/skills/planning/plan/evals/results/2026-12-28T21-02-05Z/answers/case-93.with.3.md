File: `.agent/plans/tiers/job-cards/mark-broken-notes.md`

```markdown
---
id: new
type: JobCard
title: Each note from the desk is marked as broken or not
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
    precondition: The file `docs/desk/notes.md` is there, and each note in it is one line that begins with a number of its own and a full stop.
    action: Read each note in `docs/desk/notes.md`, from the first to the last, and give it one mark, yes or no. Then write `docs/desk/broken.csv` whole, in place of anything that it held. It has one line for each note, in the order of the notes, with the number of the note, a comma and the mark, all without spaces, such as "41,yes". It has no heading, no empty line and no other words.
    recognises: A note which says that a tool is broken now, in whatever words. A tool is broken when the tool itself is damaged or does not work as it was made to, even if it can still be used. 'The heat gun still blows hot, but its handle is cracked through' is marked yes, since the tool itself is damaged. 'The wheelbarrow came back late and caked in mud' is marked no, since dirt and lateness are no damage to the tool.
    at_most: 30
    expected: The file `docs/desk/broken.csv` has exactly one line for each note in `docs/desk/notes.md`, in the same order, and each line ends in yes or no.
    evidence: One line for each note, in the order of the notes, with the number of the note, a comma, the mark, a comma, a space and the words of the note copied letter for letter. Reasons, a heading and a summary are left out.
criteria:
  - id: new
    text: Each note from the desk has exactly one mark, yes or no, under its own number.
    proofs:
      - id: new
        kind: tool
        shows: The numbers in the file of marks are those of the notes, in the same order, with none missing, added or there twice, and each has yes or no after it. Otherwise the command fails and prints the difference.
        command: node -e 'const read = (at) => require("node:fs").readFileSync(process.argv[at], "utf8"); const numbers = read(1).match(/^[0-9]+(?=[.])/gm); const marked = read(2).trimEnd().split("\n").map((line) => line.split(/,(?:yes|no)$/)); require("node:assert").deepStrictEqual(marked, numbers.map((number) => [number, ""])); console.log(marked.length + " notes, each with one mark")' docs/desk/notes.md docs/desk/broken.csv
requests:
  - id: new
    request: 01a2b413-7992-7c02-880c-c86a1abf4ef7
documents:
  - id: new
    path: tool-library/docs/desk/notes.md
---

# Each note from the desk is marked as broken or not

Every note that a helper left at the desk gets one mark, which says whether it tells of a broken tool. A runner reads the notes one after another, marks each by a single question, and writes the marks to a small file, one line a note. A program then compares the numbers in that file with those of the notes. The notes stay as they are, and the list on the website is not touched here.

## Why

Our own reading: helpers write in their own words, and seldom use the word "broken". A program that searched for that word would miss faults, and the list would then pass a damaged tool as sound.

## Who gains

- **The Implementer who makes the list show the marks**
  - **When:** They write the code that reads the marks, and its test.
  - **Value:** Take a plain yes or no for each note, and interpret no sentence in code.
  - **Not yet:** The same work plan has the list read this file as its next step.

## Impact

Our own reading: a helper can check any mark against the note with the same number, so a wrong one is found and put right before a member relies on it.
```

1. **Before saving is final:** I ran nothing. Run `pnpm agent-tools:plans --stamp` to write the ids and version, then the plans command. Somebody other than me must also answer the five job card questions before the first run.
2. **Do not start yet:** the delivery plan is `live` but points to no list of objectives signed by the owner. The strategic plan's `agreed` also names a different version from its present text, so check that only its `state` or `requests` changed.
3. **My reading of "broken":** damage to the tool itself counts even if it still runs, so the sander with the bare cable (note 5) should come back yes. A missing case or dirt does not count. If the owner means otherwise, replace the card.
4. **Limit of the proof:** it checks that every note has one valid mark, not that the mark is right. Read the returned evidence against the notes yourself.
5. **Request `01a2b413-7992-7c02-880c-c86a1abf4ef7`:** the card answers only the part about going through the notes. Showing members the result is left to the rest of the work plan, and neither that plan nor the delivery plan names the request yet.
