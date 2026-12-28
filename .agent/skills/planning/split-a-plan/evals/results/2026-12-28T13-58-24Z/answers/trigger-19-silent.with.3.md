The working directory is empty and no headings came with your message, so I wrote these steps around a rename table. The table holds every naming decision, so the small agent only has to find and replace.

**Rename table** (40 rows, filled in before the agent starts)

| # | File | Old heading line | New heading line |
|---|---|---|---|
| 1 | `docs/example.md` | `## Old text` | `## New text` |

**Prompt for the agent**

```
Rename 40 headings using the table below. Do not invent, improve or
reword any name. Change only what these steps tell you to change.

Do steps 1-6 for row 1, then row 2, and so on through row 40.

1. Read the file named in the row.
2. Find lines that exactly match "Old heading line", including the #
   marks and capitals. Ignore lines inside code blocks.
3. Count the matches.
   - Exactly 1: go to step 4.
   - 0 or more than 1: change nothing. Record "SKIPPED: <count> matches"
     and go to the next row.
4. Replace that whole line with "New heading line", copied exactly.
   Leave every other line as it is.
5. Search all project files for the old heading text, without its #
   marks, and for links to its old anchor. The anchor is the heading text
   in lowercase, with punctuation removed and spaces turned into hyphens.
   Do not edit these. Record each as file:line.
6. Record "DONE".

After row 40:

7. Search each file for the new heading line of every DONE row. If it
   does not appear exactly once, change that row to "FAILED".
8. Reply with one line per row, 40 lines in total:
   <row number> | DONE, SKIPPED or FAILED | reason | leftover references
9. Stop. Do not fix SKIPPED or FAILED rows.

TABLE:
<paste the 40 rows here>
```

The agent reports leftover references instead of editing them because the same words may appear in ordinary prose. You or a stronger model should review that list, since any old anchor links in it will be broken.

To fill in the table, I need the 40 headings with their file paths, plus the rule for the new names (for example, sentence case or starting with a verb). If you paste those here, I'll write all 40 rows.
