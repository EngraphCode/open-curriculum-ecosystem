The forty headings didn't come through: there is no list in your message, and the working folder has no files in it. The steps below are ready to use, but the table needs your headings. I haven't saved a file.

## Card: rename forty headings

**You may change:** only the heading lines listed in the table.
**You need:** a tool to search files and a tool to edit them.

| Row | File | Old line (exact) | New line (exact) | Old anchor |
| --- | --- | --- | --- | --- |
| 1 | `<path>` | `## <old heading>` | `## <new heading>` | `#<old-heading>` |
| … | | | | |
| 40 | | | | |

**Before you start**

1. Count the table rows. If there are not exactly 40, or any cell is empty or contains `<` and `>` placeholders, change nothing and report `STOPPED: table incomplete`.

**For each row, in order from 1 to 40**

2. Open the file. If it does not exist, record `NO FILE` and go to the next row.
3. Count the lines that match the old line exactly: the whole line, including the `#` marks and capitals. Do the same for the new line.
4. Use the first line below that fits:
   - Old 1, new 0: go to step 5.
   - Old 0, new 1: record `ALREADY DONE` and go to the next row.
   - Anything else: record `MISMATCH old=<count> new=<count>` and go to the next row.
5. Replace the old line with the new line. Change nothing else.
6. Count both lines again. If old is 0 and new is 1, record `RENAMED`. Otherwise undo this edit, record `FAILED` and go to the next row.
7. Search all the project's files for the old anchor. Add each match to the report as `LINK <file>:<line>`. Do not edit it.

**At the end**

8. Report one line per row: `<row> <result>`, with any `LINK` lines beneath it.
9. Check that there are 40 results, then give the total for each result. Finish with `COMPLETE` if every row is `RENAMED` or `ALREADY DONE`. Otherwise finish with `NEEDS REVIEW`.

**Never** invent or improve a heading, fix a typo, accept a near match, or try a row a second time.

## Before you hand it over

- **You settle every new name.** The agent only matches and replaces, so it has no wording choices to make.
- **Avoid reused names.** Within a file, no new line should match another row's old line, or the counts in step 3 will be wrong.
- **Links are reported, not fixed.** Renaming a heading usually breaks links to its anchor, so those need a follow-up.

Send me the forty headings with their file paths, plus the new names or the rule for making them, and I'll fill in the table and check for clashes.
