The forty headings didn't come through: there are none in your message, and the working directory has no visible files. The steps below work for any forty, but the table needs filling in first. I haven't saved this as a file.

## Job card: rename forty headings

**Input:** a table with 40 rows, completed before the agent starts. The agent never chooses or improves a name.

| # | File | Old heading line | New heading line | Old anchor | New anchor |
|---|---|---|---|---|---|
| 1 | `docs/example.md` | `## Old name` | `## New name` | `#old-name` | `#new-name` |

**Rules**
- Copy text exactly from the table, including `#` marks, capitals and punctuation.
- Edit only the files in the table and, in step 6, links to the renamed headings.
- If a step says "log", write the row number and reason in the report, then go to the next row.

**Steps**
1. Count the table rows. If there are not exactly 40, or any cell is empty, stop and report it.
2. Take the next row, starting at row 1. Open its file. If the file does not exist, log `file missing`.
3. Count the lines that exactly match the old heading, ignoring any inside code blocks. Do the same for the new heading.
4. Use the first case that fits:
   - **Old 1, new 0:** replace the old line with the new line. Change nothing else.
   - **Old 0, new 1:** log `already done`, but still do steps 5 and 6.
   - **Anything else:** log `unclear: old N, new N`. Do not edit.
5. Read the file again. Check that the old line appears 0 times and the new line once. If not, undo this row's edit and log `check failed`.
6. Search the project for the old anchor. In each link that points to this file's heading, replace the old anchor with the new one. If you cannot tell which file a link points to, leave it and log `link unclear` with its location.
7. Repeat steps 2 to 6 until row 40 is finished.
8. Report one line per row: `row number | renamed, already done or not renamed | links changed | reason logged`. Then give the totals, which must add up to 40.
9. Stop. Do not commit, and do not fix anything else you noticed.

**Done when:** all 40 rows are reported, and every row is `renamed` or `already done` with no reason left to resolve. Otherwise, hand the logged rows to a person or a stronger agent.

**Before you hand it over:** check that no new heading matches another row's old heading in the same file, because the agent could then rename the wrong one.

Send me the headings, or the path to their files, plus any naming rule you want. I'll fill in the table so the small agent has no decisions to make.
