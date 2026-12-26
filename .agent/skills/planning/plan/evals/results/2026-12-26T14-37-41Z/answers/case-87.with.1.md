## 1. Files

**Goes away:** `.agent/plans/tiers/job-cards/mark-the-notes.md`. It has never been run, so it may be taken out.

**New:** `.agent/plans/tiers/job-cards/mark-returned-tools.md`

```markdown
---
id: new
version: new
type: JobCard
title: Mark the tools that came back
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
    action: In the top folder of `tool-library`, run `node scripts/print-notes.mjs data/notes.txt`.
    script: tool-library/scripts/print-notes.mjs
    expected: Numbered lines, one for each note.
    evidence: The number of the last line.
  - id: new
    place: 2
    precondition: The program printed its lines, and each names a tool before its first colon.
    action: "Mark each line. `mend`: it says that something on the tool is broken or bent, that a part is missing from the tool or from its box, or that the tool does not work, also if only at times. `fine`: it says anything else, also that the tool is dirty, blunt or came back late. A line that says both is `mend`. Example of `mend`: The ladder has lost a foot. Example of `fine`: The spade came back wet."
    recognises: Whether the line says that something on the tool is broken or bent, that a part is missing from the tool or from its box, or that the tool does not work, also if only at times.
    at_most: 40
    expected: Each line has one mark.
    evidence: Each number, its mark, and the words that decided it.
  - id: new
    place: 3
    precondition: Each line has its mark.
    action: "Write the page `tool-library/docs/desk/marked-notes.md`. It holds one table and no other text. Its first row is `| number | tool | mark |` and its second row is `| --- | --- | --- |`. Then comes one row for each note, in the order of the program. `tool` is the text of the note before its first colon, copied exactly, without the number. Example of a row: `| 12 | Spade 9 | fine |`."
    expected: Below its first two rows, the page has as many rows as the program printed lines.
    evidence: The path of the page, and its number of rows below the first two.
criteria:
  - id: new
    text: Every note has one row on the page, with its number, its tool and one mark.
    proofs:
      - id: new
        kind: tool
        shows: It prints that each note stands on the page once, with its tool and a mark.
        runs: tool-library/scripts/check-marks.mjs
  - id: new
    text: Each mark is the one that step 2 gives for its note.
    proofs:
      - id: new
        kind: observation
        shows: The Implementer who had the card run reads every note beside its mark, and finds none that step 2 would mark otherwise.
stopping_criteria:
  - id: new
    text: A note names no tool.
documents:
  - id: new
    path: tool-library/data/notes.txt
---

# Mark the tools that came back

The helpers write a note when a tool comes back. Nobody sorts the notes, so a broken tool goes out again. A program prints them, and you mark each one and write its number, its tool and its mark to one page.

## Who gains

- The helper who mends tools sees on one page, by name, which tools to take off the shelf.
```

**Changes:** `scripts/check-marks.mjs`, whole text:

```js
// Compares the numbers, the tools and the marks on the page with the notes. Run: node scripts/check-marks.mjs
import { readFileSync } from 'node:fs';

const notes = readFileSync('data/notes.txt', 'utf8').trim().split('\n');
const rows = [...readFileSync('docs/desk/marked-notes.md', 'utf8').matchAll(/^\| *(\d+) *\| *([^|\n]+?) *\| *(mend|fine) *\|$/gmu)];
const isRight =
  rows.length === notes.length &&
  rows.every(([, number, tool], at) => Number(number) === at + 1 && tool === notes[at].split(':')[0].trim());
console.log(isRight ? 'Each note stands on the page once, with its tool and a mark.' : 'The page does not match the notes.');
process.exitCode = isRight ? 0 : 1;
```

**Made by the run, not by hand:** `docs/desk/marked-notes.md`.

## 2. Who does what next

1. **I, now:** make the three file changes above, run `pnpm agent-tools:plans --stamp`, stage the changes, run the plans command, mend any error and commit. Both commands need this library's `--root`.
2. **The small model, today, straight after:** carries out the new card, given only the card, and returns the evidence of each step. If it stops, it reports where.
3. **I, as soon as it returns:** run `node scripts/check-marks.mjs` in the top folder of `tool-library`, then read all seven notes beside their marks. I expect `mend` for 1, 3, 4 and 6, and `fine` for 2, 5 and 7. The small model is not told this.
4. **If both hold, I** commit the page and tell the helper who mends tools where it is.
5. **If either fails, I** find which words of the card misled, take the page out, replace the card with a better one and rerun. After two fixes and reruns I step back, and tell the helper not to use the page until I say it is right.
6. **I, on Friday evening:** look whether `data/notes.txt` has changed since the run. If it has, I take the page out, and steps 2 to 4 are done again.

## 3. Reasons

- The old page would hold only numbers and marks. The helper works by that page, and "4, mend" does not say which tool to take.
- The check accepted exactly that page, so it had to change too. It now compares each tool's name with its note.
- The check cannot see a wrong mark: all `fine` would pass. So somebody must read the marks before Saturday, and the card now says so.
- The old step 1 gave `tool-library/data/notes.txt`, while the check reads its paths from inside the library. The new step gives the exact command.
- The marking rule stays word for word: it settles all seven notes.
- A better card is a new file with its own ids, which the stamp writes.
- Passing the check of plans shows the card's form, not that a small model can follow it. Running it today leaves Friday for mending.
- I have run nothing, and the work plan that the card serves is not among the files here, so I could not read it.
