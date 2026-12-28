The forty headings didn't come through: your message has no list, and the project folder is empty. The steps below are ready, but **the table needs filling in before you hand them over**. I haven't saved a file.

The new names go in the table because a small agent can copy text reliably, but shouldn't be choosing names.

```markdown
# Job: rename 40 headings

Change only the heading lines listed in the table. Copy text exactly.
Never invent, improve or correct a name.

| # | File | Line | Old heading line | New heading line |
|---|------|------|------------------|------------------|
| 1 | docs/example.md | 12 | ## Old name | ## New name |
| … | | | | |
| 40 | | | | |

## Steps

1. Count the table rows. If there are not exactly 40, or any cell is
   empty or contains "…", change nothing, report "TABLE INCOMPLETE" and stop.
2. Take the rows in order, 1 to 40. For each row:
   a. Open the file and read the given line. If the file or line does not
      exist, record "MISSING" and go to the next row.
   b. If the line equals the new heading, record "ALREADY DONE" and go to
      the next row.
   c. If the line does not equal the old heading, record "MISMATCH" with
      the text you found. Change nothing and go to the next row.
   d. Replace that whole line with the new heading. Do not add or remove
      lines.
   e. Read the line again. If it equals the new heading, record "RENAMED".
      If not, record "FAILED", stop taking rows and go to step 4.
3. For each RENAMED row, search all project files for the old heading text
   without its # marks, and for its link form: lowercase, punctuation
   removed, spaces changed to hyphens, with # in front. List each match as
   file:line. Do not edit the matches.
4. Report one line per row reached: row number, result, and any text found.
   Then give the total for each result, any rows not reached, and the
   matches from step 3.

Finished means all 40 rows are RENAMED or ALREADY DONE.
Otherwise, report "NOT FINISHED" and the row numbers.
```

Step 3 is there because renaming a heading can break links to it. The agent only lists matches, since deciding which ones to change takes judgement.

Send me the headings, or the path to their files, plus any naming rule you want followed. I'll then fill in all forty rows, including proposed new names for you to check.
