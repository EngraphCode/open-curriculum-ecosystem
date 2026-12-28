I couldn't find the forty headings: your message doesn't include them, and the working directory is empty. The steps below are ready, but the table needs filling in before an agent can start. I haven't saved this as a file, because there's no plan here for it to belong to.

## Job card: rename forty headings

**Rules**
- Use only the names in the table. Never invent, improve or correct one.
- Edit only the files named in the table.
- "Matches" means the whole line is identical, including `#` marks, capitals and punctuation.

| # | File | Old heading line | New heading line | Old anchor | New anchor |
| --- | --- | --- | --- | --- | --- |
| 1 | *example:* `docs/setup.md` | `## Getting going` | `## Install the tool` | `#getting-going` | `#install-the-tool` |
| … | | | | | |
| 40 | | | | | |

**Steps**
1. Count the table rows. If there are not exactly 40, or any cell is empty, change nothing, report `STOP: table incomplete` and end.
2. Take the rows in order, from 1 to 40. Do steps 3 to 6 for each row before starting the next.
3. Open the row's file. If it does not exist, record `MISSING FILE` and go to the next row.
4. Count the lines that match the old heading, and the lines that match the new heading.
5. Do what the first matching line below says:
   - **Old 1, new 0:** replace the old line with the new line. Change nothing else.
   - **Old 0, new 1:** record `ALREADY DONE` and go to the next row.
   - **Any other counts:** record `SKIPPED: old <count>, new <count>` and go to the next row.
6. Read the file again. If the new line appears once and the old line does not appear, record `RENAMED`. Otherwise, record `FAILED`, report the results so far and end.
7. After row 40, search the project for each old anchor. Do not edit the links. List each hit as `<file>:<line> <old anchor> -> <new anchor>`.
8. Report one result for each of the 40 rows, the total for each result, and the list from step 7. Do not commit.

**Done when:** all 40 rows are `RENAMED` or `ALREADY DONE`. If any row has another result, report `NOT DONE` and list those rows.

## Before you hand it over
- **Choose every new name first.** Naming takes judgement, so the small agent should only copy.
- **Check for clashes.** Within a file, no new heading should match another row's old heading.
- **Decide who fixes the links.** Renaming a heading usually breaks links to its anchor. The card only lists them, because the same anchor can exist in several files.

Send me the headings, or the path to their files, plus the new names or the naming rule you want. I'll then fill in all 40 rows, including the anchors.
