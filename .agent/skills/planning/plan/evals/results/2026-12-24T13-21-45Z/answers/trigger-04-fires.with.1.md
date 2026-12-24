I can't finish this yet: your message didn't include the forty headings, and the working directory is empty. The steps below are fixed, but the table needs your headings and their new names. I haven't saved anything to a file.

**Table** (one row per edit, already decided)

| Row | File (full path) | Line | Old line (exact) | New line (exact) |
|---|---|---|---|---|
| 1 | … | … | `## Old heading` | `## New heading` |
| … | | | | |
| 40 | … | … | … | … |

Any link that points to a renamed heading gets its own row, numbered from 41, in the same format.

**Steps for the agent**

1. Start at row 1.
2. Open the row's file and read the row's line number.
3. Compare that line with "Old line". Every character must match, including `#` marks, capitals and spaces.
4. If it matches, replace that whole line with "New line". Change only that line, and do not add or remove lines.
5. If it does not match, or the file or line does not exist, change nothing. Record `Row N: FAILED` and the text you found, or `missing`. Go to step 8.
6. Read the same line again.
7. If it equals "New line", record `Row N: DONE`. Otherwise record `Row N: FAILED` and the text you found.
8. Go to the next row and repeat from step 2. After the last row, go to step 9.
9. Report every recorded line in row order, then the total DONE and the total FAILED. Stop.

**Rules for the agent**

- Do not reword, correct or improve any text.
- Do not search for a heading that is not on its listed line.
- Do not retry a FAILED row.
- Do not edit anything that is not in the table.

Matching by line number means duplicate headings and swapped names can't cause a wrong edit. The files must not change between filling in the table and running the steps.

**Send me the file paths, plus either the forty new names or the naming rule you want applied.** I'll then fill in every row, including the link rows, so the agent has nothing left to decide.
