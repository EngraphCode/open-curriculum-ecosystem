I can't finish this yet: your message didn't include the forty headings, and the working directory has no files. The steps below are complete, but the table needs your headings. I haven't saved a file, because the planning skill allows a job card only under an existing work plan, and there isn't one here.

## Job card: rename forty headings

**Table** (one row per heading, 40 rows, filled in before the agent starts)

| Row | File (absolute path) | Old line (exact, with `#` marks) | New line (exact, with `#` marks) |
| --- | --- | --- | --- |
| 1 | | | |
| … | | | |
| 40 | | | |

**Steps**

1. Count the table rows. If there are not exactly 40, or any cell is empty, write `STOPPED: table incomplete` and end.
2. For each row, 1 to 40, before editing anything:
   1. Read the file.
   2. Count the lines identical to the old line, including capitals, spaces and punctuation.
   3. Count the lines identical to the new line.
   4. Record `row, old count, new count`.
3. If any row is not `old 1, new 0`, write `STOPPED: precheck`, list those rows with their counts, and end. Edit nothing.
4. For each row, 1 to 40, in order:
   1. Replace the whole old line with the new line, copied from the table.
   2. Read the file again.
   3. If the old line appears 0 times and the new line once, record `row: done`. Otherwise write `STOPPED: row N`, list the rows done so far, and end.
5. Write `DONE: 40 of 40`, followed by the 40 row records.

**Never**
- Change a word, capital or mark in the table's text.
- Edit any line that is not an old line in the table.
- Fix a typo, link or table of contents. These are outside this job.
- Retry or work around a failed step. Stop and report it.

## Before you hand it over

- **New names:** these must be settled in the table. "Make it clearer" would leave the agent a choice.
- **Links:** renaming a heading usually breaks `#anchor` links to it. If any exist, they need their own table of exact old and new text.
- **Repeated headings:** if the same heading appears twice in one file, the precheck stops the run. Those rows need a line number as well.

Send me the forty headings with their file paths, plus the new names or the rule for making them. I'll fill in the table and check for clashes and links that would break.
