The forty headings aren't in your message, and the working directory is empty, so I wrote these steps around a rename table. You or a stronger model fill in the table, so the cheap agent never has to choose a name.

**Rename table** (40 rows, filled in before the agent starts)

| # | File | Line | Old heading (exact, with `#` marks) | New heading (exact, with `#` marks) |
|---|---|---|---|---|
| 1 | | | | |

**Instructions for the agent**

```
You will rename 40 headings using the table provided. Do not invent, improve,
or correct any name. Change only heading lines and links to those headings.

BEFORE EDITING
1. Count the table rows. If there are not exactly 40, or any cell is empty,
   stop and report it.
2. If two rows give the same new heading in the same file, stop and report
   the row numbers.

FOR EACH ROW, in order from 1 to 40
3. Open the file and read the listed line.
4. Compare it with the old heading, character by character.
   - Match: go to step 5.
   - No match: mark the row SKIPPED, write down what the line says, and go to
     the next row. Do not search for a similar heading.
5. Replace that line with the new heading. Do not add or remove lines.
6. Read the line again. If it equals the new heading exactly, mark the row
   RENAMED. Otherwise, mark it FAILED and stop.

AFTER ROW 40
7. For each RENAMED row, work out the old and new anchors: drop the # marks,
   make the text lowercase, delete punctuation except hyphens and underscores,
   and change each space to a hyphen.
8. Search all project files for "#" followed by the old anchor. Update a link
   only if it points to the renamed heading's file. If you cannot tell, leave
   it and list it as UNSURE.
9. Search for the old heading text. List any matches outside heading lines as
   MENTIONS. Do not change them.

REPORT
10. Output one line per row: number, RENAMED / SKIPPED / FAILED / NOT REACHED,
    and the reason if not RENAMED. Then list links updated, UNSURE links, and
    MENTIONS. The four status counts must add up to 40.
```

This assumes Markdown files with `#` headings and GitHub-style anchors. If your site generates anchors differently, or uses custom heading IDs, step 7 needs to change. Repeated headings in one file also need a manual link check, because GitHub adds `-1`, `-2` and so on to their anchors.

Send me the forty headings, or the path to the files, along with the naming style you want. I can then fill in the table so the steps are ready to hand over.
