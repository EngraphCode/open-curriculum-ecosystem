I can't fill in the renames yet: this repo has no headings or documents in it, and your message didn't include the list. The steps below are complete except for the table, which has to be filled in first because choosing the new names is the one real decision here. I haven't saved a file, as there's no plan here for a job card to belong to.

## Job card: rename forty headings

**May change:** only the lines listed in the table.

| # | File | Line | Old line | New line |
|---|---|---|---|---|
| 1 | `path/to/file.md` | 12 | `## Old heading` | `## New heading` |
| … | | | | |
| 40 | | | | |

Old and new lines are written in full, including the `#` marks.

**Steps**

1. Count the table rows. If there are not exactly 40, or any cell is empty, change nothing, report `BAD TABLE` and end.
2. For every row, read the given line of the file. If it matches "Old line" character for character, mark the row `READY`. Otherwise mark it `MISMATCH` and record the text found there.
3. If any row is `MISMATCH`, change nothing, report those rows and end.
4. Take the rows in order, 1 to 40. Replace the whole of the given line with "New line". Do not add or remove lines.
5. For every row, read the given line again. If it matches "New line" exactly, mark the row `DONE`. Otherwise mark it `FAILED` and record the text found there.
6. Run `git diff --numstat` and copy its output into the report. Added and removed lines should each total 40.
7. Report all 40 rows with their marks, then the two totals. If any row is `FAILED` or either total is not 40, put `NOT COMPLETE` on the first line. Otherwise put `COMPLETE`.

**At every step:** do not correct spelling, improve a name, look for a heading elsewhere or fix a failure. If a step cannot be carried out as written, stop and report its number.

## Before you hand it out

- **Start clean:** the files must be committed first, or step 6 will count other changes.
- **Links will not be updated:** links to the old headings, such as `#old-heading`, will break. If there are any, add each affected line as its own table row and change every 40 in the card to the new total.
- **A script may suit this better:** once the table is full, nothing is left to judge, so a short script would be cheaper and more reliable than an agent.

Send me the forty headings with their file paths, plus the new names or the rule for making them, and I'll fill in the table. If you only have a rule, I'll propose all forty names for you to approve first.
