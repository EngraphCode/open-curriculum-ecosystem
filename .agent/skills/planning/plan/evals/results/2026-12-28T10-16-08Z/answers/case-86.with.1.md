**Don't run the card as it stands.** I replace it with a better one, and the small model starts once somebody other than me has tested that.

## 1. Files

**Goes away:** `.agent/plans/tiers/job-cards/mark-the-notes.md`

**New:** `.agent/plans/tiers/job-cards/mark-tools-to-mend.md`

```markdown
---
id: new
version: new
type: JobCard
title: Mark the tools that need a mend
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
    expected: Numbered lines, one for each note.
    evidence: The number of the last line.
  - id: new
    place: 2
    precondition: The program printed 40 lines or fewer, and each note names a tool.
    action: "Give each note one mark, `mend` or `fine`. `mend`: the note says that something on the tool is broken, bent, loose, stuck, worn or missing, or that the tool does not work as it should, or it leaves open whether something is wrong. `fine`: every other note. Dirt, paint, lateness, and who caused a fault or when, never change the mark. Example of `mend`: `Wheelbarrow 9: the tyre pump is missing, Ms Bell says it never had one`. Example of `fine`: `Spade 5: caked in mud and two days late`."
    recognises: Whether the note tells of a fault in the tool or a missing part.
    at_most: 40
    expected: Each note has exactly one mark.
    evidence: The number and the mark of each note, in the order printed.
  - id: new
    place: 3
    precondition: Each note has exactly one mark.
    action: "Write the page `tool-library/docs/desk/marked-notes.md`. It has one line for each note, in the order printed: the number, a full stop, a space, the mark, a space, `|`, a space, and the note copied letter for letter. Example: `5. fine | Spade 5: caked in mud and two days late`. Write no heading, no empty line, no reason and nothing else."
    expected: The page has as many lines as the program printed.
    evidence: The whole text of the page.
criteria:
  - id: new
    text: Each note stands once on the page, in its order, with the mark `mend` or `fine`.
    proofs:
      - id: new
        kind: tool
        shows: The program compares the page with the notes, prints how many are marked, and ends with no error.
        runs: tool-library/scripts/check-marks.mjs
        command: node scripts/check-marks.mjs data/notes.txt docs/desk/marked-notes.md
stopping_criteria:
  - id: new
    text: A note names no tool. Then no page is written, and the number of that note is reported.
documents:
  - id: new
    path: tool-library/data/notes.txt
---

# Mark the tools that need a mend

The helpers write a note when a tool comes back. A program prints the notes, the runner marks each one `mend` or `fine`, and the marks go to one page. A second program compares that page with the notes.

## Why

Nobody sorts the notes, so a broken tool goes out again.

## Who gains

- **The helper who mends tools**
  - **When:** On Saturday morning a pile of notes lies there, and some of them tell of a fault.
  - **Value:** They see which tools have to come off the shelf.
  - **Happened:** A broken tool went out again.

## Impact

Members no longer take a broken tool home.
```

**New:** `scripts/check-marks.mjs`

```js
// Compares a page of marked notes with the notes: each note once, in order, with one allowed mark.
import { readFileSync } from 'node:fs';

const MARKS = ['mend', 'fine'];
const linesOf = (path) => readFileSync(path, 'utf8').trim().split('\n');

const notes = linesOf(process.argv[2]);
const marked = linesOf(process.argv[3]);
const faults = [];

if (marked.length !== notes.length) {
  faults.push(`${notes.length} notes, but ${marked.length} lines on the page`);
}
notes.forEach((note, at) => {
  const allowed = MARKS.map((mark) => `${at + 1}. ${mark} | ${note}`);
  if (!allowed.includes(marked[at])) {
    faults.push(`Line ${at + 1} is not "${at + 1}. mend | ${note}" or the same with "fine"`);
  }
});

if (faults.length > 0) {
  console.error(faults.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`${notes.length} notes, each marked`);
}
```

`docs/desk/marked-notes.md` is not made now. The runner writes it.

## 2. Who does what next

1. **Whoever carries out this reply** makes the changes above. They run the plans command with `--stamp`, which fills in each `new`, then stage the changes, run the check of plans and commit. They also run the card's proof command once: it must fail, because there is no page yet.
2. **The Coordinator** confirms two things in the parent plans, which are not in this checkout:
   - The delivery plan or strategic plan above this card has `agreed`. If neither has, nothing runs.
   - Whether the work plan asks for the `ask` mark. If it does, I write a second card for it, with its own page. This card does not wait for that.
3. **A fresh agent who wrote neither card** answers the five questions for job cards on the new one, today. They get only the path of the card and the questions. If any answer is no, I replace the card again before a run.
4. **The small model** (`runner-sonnet-low`) then carries out the card. Its whole prompt is the card's path.
5. **I** look at the evidence of each step today. **A reader who did none of the work** runs the proof and reads each mark against its note, because the program cannot tell whether a mark is right.
6. **The helper who mends tools** uses the page on Saturday 21 November, only after that reading. If it is not ready by Friday evening, the Coordinator tells them to read `data/notes.txt` itself.

## 3. Reasons

1. The old card asks two things in one step: is there a fault, and did the member have a part in it.
2. Its marks overlap. Ladder 1 fits both `mend` and `ask`, so two runners could differ and a bent rung could stay on the shelf.
3. It gives no worked examples and no rule for border cases such as a missing dust bag or a hammer covered in paint.
4. Its proof only prints the page, so it would pass with wrong, missing or invented marks.
5. It never says what a line of the page holds, or in what order.
6. The README shows a use only for `mend`, so I left `ask` out, and I say so openly.
7. A doubtful note gets `mend`: a sound tool held back does less harm than a broken one lent out.
8. A card that falls short is replaced by a new file, not edited. It never ran, so it may be taken out.
9. I wrote the new card, so I cannot be the one who tests it. There is time before Saturday.
10. I have run nothing: neither the new card nor the program has been tested.
