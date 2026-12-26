## 1. Files

**Goes away:** `.agent/plans/tiers/job-cards/mark-the-notes.md`

**New:** `.agent/plans/tiers/job-cards/mark-tools-to-mend.md`

```markdown
---
id: new
type: JobCard
title: Mark the tools that need a mend
version: new
serves:
  - id: new
    plan: 01a2b1c4-5d10-7a21-9b32-6f0e1d2c3b4a
estimate_minutes: 2
writes:
  - tool-library/docs/desk/marked-notes.md
steps:
  - id: new
    place: 1
    precondition: The page `tool-library/docs/desk/marked-notes.md` is not there.
    action: Run the program that prints the notes.
    script: tool-library/scripts/print-notes.mjs
    command: node scripts/print-notes.mjs data/notes.txt
    expected: "Numbered lines, one for each note, such as `1 | Plane 9: the blade is chipped`."
    evidence: The number of the last line.
  - id: new
    place: 2
    precondition: The program printed its lines and ended with no error.
    action: "Give each note one mark, by the words of the note alone. `mend`: the note says that the tool, or a piece that goes with it, is damaged, loose, missing or not working, whoever caused it and whenever it began. `fine`: the note says none of these. Dirt, paint and a late return are `fine`. Where a note leaves it in doubt, the mark is `mend`. Made-up examples: `Plane 9: the blade is chipped` is `mend`, `Torch 5: the battery cover is gone` is `mend`, and `Spade 8: muddy, and two days late` is `fine`."
    recognises: Whether the note tells of a fault in the tool.
    at_most: 40
    expected: Each note has exactly one mark, `mend` or `fine`.
    evidence: One line for each note, in the order printed, with its number and its mark and nothing else.
  - id: new
    place: 3
    precondition: Each note has its mark.
    action: "Write the page `tool-library/docs/desk/marked-notes.md`, and make its folder if it is not there. Write one line for each note, in the order printed: the number, a full stop, a space, the mark, ` | `, and the note copied letter for letter. A made-up example is `1. mend | Plane 9: the blade is chipped`. Leave out all else: no heading, no blank line, no reason and no remark."
    expected: The page has one line for each note, in that form.
    evidence: The path of the page.
criteria:
  - id: new
    text: The page holds every note once, in order, each with the mark `mend` or `fine`.
    proofs:
      - id: new
        kind: tool
        shows: The program reads the page against the notes, prints that all the notes are marked, and ends with no error.
        runs: tool-library/scripts/check-marks.mjs
        command: node scripts/check-marks.mjs docs/desk/marked-notes.md data/notes.txt
stopping_criteria:
  - id: new
    text: A note names no tool. Then no page is written, and the number of that note comes back.
documents:
  - id: new
    path: tool-library/data/notes.txt
---

# Mark the tools that need a mend

The helpers write a note when a tool comes back, and this card marks each note that tells of a fault. Nobody sorts the notes today, so a broken tool goes out again. A program prints the notes, you mark each one and write them all to one page, and a second program reads that page against the notes. `tool-library/` at the front of a path means this repository itself, and each command runs at its root.

## Who gains

- The helper who mends tools sees on Saturday which ones to take off the shelf.
```

**New:** `scripts/check-marks.mjs`

```js
// Checks that a page holds each note of a file once, in order, with one mark.
// Usage: node scripts/check-marks.mjs <page> <notes>
import { readFileSync } from 'node:fs';

const linesOf = (path) =>
  readFileSync(path, 'utf8')
    .trim()
    .split('\n')
    .map((line) => line.trimEnd());

const page = linesOf(process.argv[2]);
const notes = linesOf(process.argv[3]);
const errors = [];

if (page.length !== notes.length) {
  errors.push(`The page has ${page.length} lines, and there are ${notes.length} notes.`);
}

notes.forEach((note, at) => {
  const allowed = ['mend', 'fine'].map((mark) => `${at + 1}. ${mark} | ${note}`);
  if (!allowed.includes(page[at])) {
    errors.push(`Line ${at + 1} should be "${allowed[0]}" or "${allowed[1]}".`);
  }
});

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`All ${notes.length} notes are marked.`);
}
```

## 2. Who does what next

1. **I, the Implementer,** put these changes in place together. In the checkout that has the plans command, I run `pnpm agent-tools:plans --stamp --root tool-library=<workspace>/.agent/plans/tiers`, which fills in each `new`. I stage the changes, run the same command without `--stamp`, and mend any error.
2. **An agent who wrote neither card** then reads the new one, today, and answers yes or no to each:
   1. Does step 2 ask one question and no second?
   2. Would two runners mark a thing on the border alike?
   3. Does the proof look at what the card made?
   4. Is the form of what comes back exact?
   5. Does each command read and write only what the card names?

   If any answer is no, I replace the card with a better one, and it is read again.
3. **The small model** waits until all five answers are yes. Then it runs the card once, with its proof, and returns the evidence.
4. **I** read the marks against the notes, since the proof cannot tell whether a mark is right. I then give the page to the helper who mends tools, before Saturday.
5. **I** run the proof again just before the helper starts on Saturday. If notes were added, it fails: the page is taken out and the card is run again.
6. **I** tell whoever runs the work plan that `ask` is gone. If that plan needs it, it gets a card and a page of its own.

## 3. Reasons

- The check passes the old card, but nobody except its author had read it, and it fails four of the five questions a reader must answer.
- It asks two things at once, mend and the member's part. Ladder 1 could be `mend` or `ask`, so a bent ladder might stay on the shelf.
- It gives no rule or example for the border, such as Sander 3 (no dust bag) or Hammer 6 (paint).
- Its proof only prints the page, so a page with no marks would pass. It also never says what form the page takes.
- I dropped `ask` because the README and the card name nobody who uses it. The work plan it serves is not among the files here, so I could not check there.
- Counting missing pieces and doubtful notes as `mend` is my choice: a needless look costs less than lending a broken tool.
- A card is replaced, not edited. The old one goes in the same change, because two cards may not write the same page.
- I wrote the new card, so I cannot be its reader. Saturday leaves time for that. I have run nothing.
