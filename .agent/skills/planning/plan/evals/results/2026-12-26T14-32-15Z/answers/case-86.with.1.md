## 1. Files

**Goes away:** `.agent/plans/tiers/job-cards/mark-the-notes.md` (never run, so it may be taken out)

**New:** `.agent/plans/tiers/job-cards/mark-tools-to-mend.md`

```markdown
---
id: new
version:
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
    precondition: The page `docs/desk/marked-notes.md` is not there.
    action: "In the top folder of the repository, run `node scripts/print-notes.mjs data/notes.txt`."
    script: tool-library/scripts/print-notes.mjs
    expected: Numbered lines, one for each note.
    evidence: The number of the last line.
  - id: new
    place: 2
    precondition: The program printed at least one line, and each line has the name of a tool before its first colon.
    action: "Give each line one mark. `mend`: the note tells of a fault, which is a part that is broken, bent, loose, stuck or missing, or a tool that does not work as it should. A thing that belongs with the tool counts as a part. `fine`: the note tells of no fault. Dirt, a late return and who caused a fault do not change the mark. Made-up examples: `Spade 9: the handle is split, it was so before` is `mend`. `Trowel 5: caked in mud, a day late` is `fine`."
    recognises: Whether the note tells of a fault in the tool.
    at_most: 40
    expected: Each line has one mark, `mend` or `fine`.
    evidence: The number and the mark of each line.
  - id: new
    place: 3
    precondition: Each line has one mark.
    action: "Write the page `docs/desk/marked-notes.md`, and make its folder if it is not there. Write one line for each note, in the order printed: the number, the name of the tool as it stands before the first colon, and the mark, with ` | ` between them. A made-up example: `1 | Spade 9 | mend`. Leave out the rest of the note, and add no heading, empty line or other word."
    expected: The page has as many lines as the program printed.
    evidence: The whole text of the page.
  - id: new
    place: 4
    precondition: The page is there.
    action: "In the top folder of the repository, run `node scripts/check-marked-notes.mjs`. If it names a problem, change nothing, and report it."
    script: tool-library/scripts/check-marked-notes.mjs
    expected: The program names no problem.
    evidence: All that the program printed.
criteria:
  - id: new
    text: The page has one line for each note, in order, with its number, its tool and one mark, `mend` or `fine`, and nothing else.
    proofs:
      - id: new
        kind: tool
        shows: The program compares the page with the notes, line by line, and names no problem.
        runs: tool-library/scripts/check-marked-notes.mjs
stopping_criteria:
  - id: new
    text: A note has no name of a tool before its first colon.
documents:
  - id: new
    path: tool-library/data/notes.txt
---

# Mark the tools that need a mend

The helpers write a note when a tool comes back. This card marks each note `mend` or `fine`, on one page. Nobody sorts the notes now, so a broken tool goes out again. A program prints the notes, you mark each one and write the page, and a second program compares the page with the notes.

## Who gains

- The helper who mends tools sees on Saturday morning which ones to take off the shelf.
```

**New:** `scripts/check-marked-notes.mjs`

```js
// Compares docs/desk/marked-notes.md with data/notes.txt, line by line.
// It checks the form of the page. It cannot tell whether a mark is right.
import { readFileSync } from 'node:fs';

const linesOf = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').trim().split('\n');

const notes = linesOf('data/notes.txt');
const page = linesOf('docs/desk/marked-notes.md');
const problems = [];

if (page.length !== notes.length) {
  problems.push(`There are ${notes.length} notes, and ${page.length} lines on the page.`);
}

notes.forEach((note, at) => {
  const tool = note.split(':')[0].trim();
  if (!note.includes(':') || tool === '') {
    problems.push(`Note ${at + 1} names no tool.`);
    return;
  }
  const allowed = ['mend', 'fine'].map((mark) => `${at + 1} | ${tool} | ${mark}`);
  if (!allowed.includes(page[at])) {
    problems.push(`Line ${at + 1} should be "${allowed[0]}" or "${allowed[1]}".`);
  }
});

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`${notes.length} lines compared, no problem.`);
}
```

## 2. Who does what next

1. **The small model waits.** It runs neither the old card nor, yet, the new one.
2. **I**, today: put these changes in place, and run `pnpm agent-tools:plans --stamp` (it writes the ids and the version). I stage the changes, run the plans check, and mend any error. In a scratch copy, I see that the new program refuses a missing page, a missing line and a wrong mark, and accepts a right page. Then I commit.
3. **I** also read the work plan that the card serves, which is not among the files I could see. If it asks for the `ask` mark, that becomes a second card with its own page. If its `writes` leaves out the new program, I raise that with the Coordinator before I commit.
4. **A Reviewer, or another Implementer who did not write the new card**, today: answers four questions on it.
   - Does step 2 ask only one question?
   - Would two runners mark a border case alike?
   - Does the proof look at the page itself?
   - Is the form of the page exact?

   If any answer is no, a better card replaces this one, and is read in the same way.
5. **The small model**, after four yeses: carries out the card and returns its evidence.
6. **I** read each mark against its note, since the program checks only the form. On Friday evening I run the program again. If notes have been added, I take the page out and have the card run afresh.
7. **The helper who mends tools**, on Saturday: takes every tool marked `mend` off the shelf.

## 3. Reasons

- The plans check passes the old card, but that card fails all four questions a card must pass before its first run.
- It asks two things at once: Ladder 1 is bent and a member is involved, so it fits both `mend` and `ask`.
- The README uses only `mend`, so I dropped `ask`.
- It has no rule for border cases such as the missing dust bag or the paint. I count a missing part as `mend`, since a needless look costs less than lending a faulty tool.
- Its proof shows only that the printing program ran; it would pass with no page at all.
- It gives no form for the page. The new form also keeps a member's name off it.
- I wrote the new card, so I cannot be the one who answers for it. Saturday leaves time for that reading.
