I haven't run anything: the new card and the new script are both untested. **The old card should not run.** This replaces it.

## 1. Files

**Goes away:** `.agent/plans/tiers/job-cards/mark-the-notes.md`

**New:** `scripts/check-marks.mjs`

```js
// Checks that a page holds each note of a file once, in order, with one mark.
import { readFileSync } from 'node:fs';

const [notesPath, pagePath] = process.argv.slice(2);
const linesOf = (path) => readFileSync(path, 'utf8').trim().split('\n');
const notes = linesOf(notesPath);
const page = linesOf(pagePath);

const wrong = [];
for (let at = 0; at < Math.max(notes.length, page.length); at += 1) {
  const allowed =
    at < notes.length
      ? ['mend', 'fine'].map((mark) => `- ${at + 1} | ${mark} | ${notes[at]}`)
      : [];
  if (!allowed.includes(page[at])) wrong.push(at + 1);
}

if (wrong.length > 0) {
  console.error(`Wrong or missing lines: ${wrong.join(', ')}`);
  process.exitCode = 1;
} else {
  console.log(`All ${notes.length} notes are on the page, each with one mark.`);
}
```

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
    precondition: The program printed its lines, and each note names a tool.
    action: "Give each line one mark. `mend`: the note says that a part of the tool is, or may be, broken, bent, loose or worn, or that the tool does not, or may not, work as it should. Who caused it, and when, makes no difference. `fine`: the note says none of this. A tool that is only late or dirty, or that only lacks a thing kept with it, such as a bag or a case, is `fine`. Made-up examples: `Shears 9: a blade is cracked, the member says it was like that before` is `mend`. `Pump 5: it may be leaking` is `mend`. `Rake 8: muddy, and its cover is gone` is `fine`."
    recognises: Whether the note tells of a fault, or a possible fault, in the tool itself.
    at_most: 40
    expected: Each line has one mark, `mend` or `fine`.
    evidence: The number and the mark of each line.
  - id: new
    place: 3
    precondition: Each line has its mark.
    action: "Write the page `tool-library/docs/desk/marked-notes.md`. It has one line for each note, in the order printed, in this form: `- <number> | <mark> | <note>`. Copy the note letter for letter. A made-up example of a whole line: `- 12 | mend | Pump 5: it may be leaking`. Write no heading, no empty line between the lines, and nothing else."
    expected: The page is there, with one line for each note.
    evidence: The path of the page, and its whole text.
  - id: new
    place: 4
    precondition: The page is there.
    action: Run the program that checks the page. If it ends with an error, change nothing, stop and report what it printed.
    script: tool-library/scripts/check-marks.mjs
    command: node scripts/check-marks.mjs data/notes.txt docs/desk/marked-notes.md
    expected: The program says that all the notes are on the page, each with one mark.
    evidence: The line that the program printed.
criteria:
  - id: new
    text: Each note stands on the page once, in order, with one mark, `mend` or `fine`.
    proofs:
      - id: new
        kind: tool
        shows: The program compares the page with the notes, and says that all of them are there, each with one mark. It names any line that is wrong or missing, and ends with an error.
        runs: tool-library/scripts/check-marks.mjs
        command: node scripts/check-marks.mjs data/notes.txt docs/desk/marked-notes.md
stopping_criteria:
  - id: new
    text: A note names no tool.
documents:
  - id: new
    path: tool-library/data/notes.txt
---

# Mark the tools that need a mend

The helpers write a note when a tool comes back. A program prints the notes, each one is marked `mend` or `fine`, and the marks are written with the notes to one page. A second program checks that no note is missing or changed.

## Why

Nobody sorts the notes, so a broken tool goes out again.

## Who gains

- **The helper who mends tools**
  - **When:** A pile of notes lies there, and some of them tell of a fault.
  - **Value:** They see which tools have to come off the shelf.
  - **Happened:** A broken tool went out again.

## Impact

Members no longer take a broken tool home.
```

## 2. Who does what next

1. **I, who hold the work plan, today:**
   - Confirm that the delivery plan or strategic plan above it has `agreed`. Neither that plan nor the work plan is in this checkout. If neither has it, nothing starts.
   - Add `scripts/check-marks.mjs` to the work plan's `writes` if it is missing.
   - Run the plans command with `--stamp`, which fills in each `new`. Stage the changes, run the check, mend any error and commit.
   - Try the new script on a throwaway page: a right one must pass, and one with a line missing must fail.
2. **Somebody who did not write the new card, today:** answer the five questions on it. They also confirm that a tool lacking only its bag stays on the shelf (`Sander 3`). If any answer is no, I replace the card before a run.
3. **The small model, only after that:** its whole prompt is `.agent/plans/tiers/job-cards/mark-tools-to-mend.md`.
4. **I, when it returns:** look at the evidence of each step and run the proof again. **A reader who did none of the work** then compares every mark with its note, since the script cannot judge a mark.
5. **I, on Friday evening:** run the proof again. If notes have been added, it fails, and the page must be made afresh before Saturday.
6. **The helper who mends tools, on Saturday:** take each tool marked `mend` off the shelf.

## 3. Reasons

- The plan check passes the old card, but it fails the five questions a non-author must answer before a first run.
- It asks two things at once: does the tool need a mend, and had the member a part in it? `Ladder 1` fits both `mend` and `ask`, so a bent ladder could stay on the shelf.
- I dropped `ask`: nothing here shows who reads it. If the work plan wants it, it needs a card of its own.
- It has no examples, so runners could differ on the sander, the hammer and the ladder. The new ones are made up.
- Its proof only prints the page back, so a page with wrong or missing marks would pass.
- It fixes no form for the page, so the helper might get marks without the tools' names.
- A possible fault counts as `mend`, because a wrong `fine` sends a broken tool out again.
- A card that falls short is replaced by a new file, not edited. This one never ran, so it may be taken out.
- Saturday leaves time for a second reader, so there is no need to run it now.
