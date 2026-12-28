I can't see the forty headings: your message has no list, and the working directory has no files. The steps below are complete, but the table needs your headings before an agent can run them. I haven't saved a file.

The new names are decided in the table beforehand, so the agent only copies text.

```markdown
# Job: rename 40 headings

Use only the table below. Copy text exactly, including `#` marks, capitals,
spaces and punctuation. Do not improve, correct or invent any text.
Change nothing that is not in the table.

| Row | File (full path) | Line | Old line | New line |
| --- | --- | --- | --- | --- |
| 1 | | | | |
| … | | | | |
| 40 | | | | |

## Steps

1. Count the table rows. If there are not exactly 40, or any cell is empty,
   write `STOPPED: table incomplete` and end the job.
2. Start at row 1.
3. Read the row's File at the row's Line.
4. Compare that line with Old line:
   - Same as Old line: go to step 5.
   - Same as New line: record `ALREADY DONE`. Go to step 7.
   - Anything else, or the file or line is missing: record `MISMATCH`. Go to step 7.
5. Use the Edit tool once on that file, with old text = Old line,
   new text = New line, and replace-all off.
   If it gives an error, record `EDIT FAILED`. Do not retry. Go to step 7.
6. Read the same line again.
   - Same as New line: record `RENAMED`.
   - Anything else: record `CHECK FAILED`, then go to step 8.
7. If this was row 40, go to step 8. Otherwise take the next row and go to step 3.
8. Write the report: one line per row, as `row number: result`.
   For rows not reached, write `NOT REACHED`.
   Under it, write how many rows have each result.
9. End the job. Do not fix any row that was not renamed.
```

**Before you hand it over**
- **Settle every new name.** Leave no "or", "TBD" or naming rule in the table.
- **Freeze the files.** Any added or removed line makes the line numbers wrong, and those rows will come back as `MISMATCH`.
- **Check for links to the old headings.** Renaming `## Set up` breaks links to `#set-up`. This job doesn't touch links, so they need a second table in the same format.

Send me the headings, or the path to their files, along with the new names or the rule for choosing them. I'll fill in all forty rows and list any links that would break.
