I don't have the forty headings: none came with your message, and the working directory is empty. The steps below are fixed, but the table needs your real headings before you hand it over. I haven't saved it as a file.

The new names are decided in advance, so the small agent only matches and replaces.

---

**Task:** Rename the 40 headings in the table. Change nothing else.

| # | File | Old heading line (exact) | New heading line (exact) |
|---|---|---|---|
| 1 | `path/to/file.md` | `## Old text` | `## New text` |
| … | | | |
| 40 | | | |

**Do steps 1 to 5 for each row, in order from 1 to 40.**

1. Open the file named in the row.
2. Find every line that is exactly the old heading: same `#` marks, capitals and punctuation. Ignore lines inside code blocks.
3. Count the matches:
   - **Exactly one:** go to step 4.
   - **None, or more than one:** change nothing. Record `SKIPPED, <count> matches` and go to the next row.
4. Replace that whole line with the new heading, copied exactly from the table. Do not correct or improve it.
5. Record `DONE` and go to the next row.

**After row 40:**

6. For each `DONE` row, search its file for the new heading line. If it is not there exactly once, change the record to `FAILED`.
7. Search all the project's files for links to the old headings (`#old-text`). List each file and line. Do not edit them.
8. Report all 40 rows with their record, the totals for `DONE`, `SKIPPED` and `FAILED`, and the list of links. The totals must add up to 40.

**Never:** invent a heading, change a heading's level, edit body text, rename a file, or retry a skipped row with a similar heading.

---

One check before you hand it over: no new heading should match another row's old heading in the same file, or a later row could rename it twice.

**To finish this, send me the headings (or their file paths) and the rule for the new names**, such as sentence case or starting with a verb. I'll fill in all 40 rows and check for clashes. If the links should be updated too, tell me and I'll add the exact replacements to the table.
