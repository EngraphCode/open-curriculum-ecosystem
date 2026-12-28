I can't see the forty headings: your message didn't include them, and this workspace has no files in it. The steps below are ready, but the table needs your headings before an agent can run them. I haven't saved a file.

The new names must be settled first. A small agent can copy a name reliably, but shouldn't be choosing one.

## Job card: rename forty headings

**You may edit only** the files named in the table. **Change only** the heading lines in the table and links that point to them.

| # | File | Old heading line (exact, with `#` marks) | New heading line (exact) | Old anchor | New anchor | Result |
|---|---|---|---|---|---|---|
| 1 | `docs/example.md` | `## Old name` | `## New name` | `#old-name` | `#new-name` | |
| … | | | | | | |
| 40 | | | | | | |

Do rows 1 to 40 in order. Finish one row before starting the next.

1. Search the row's file for lines that exactly match the old heading line. Ignore matches inside code blocks.
2. Count the matches:
   - **One:** go to step 3.
   - **None:** write `NOT FOUND` in Result and go to the next row.
   - **Two or more:** write `DUPLICATE` in Result and go to the next row.
3. Replace that whole line with the new heading line, copied exactly.
4. Search the row's file for links to the old anchor, written `](#old-anchor)`. Replace only the anchor with the new one.
5. Search the other files in the table for links to this file that end in the old anchor. Replace only the anchor.
6. Search the row's file for the new heading line. If it appears exactly once, write `DONE`. Otherwise write `CHECK`.

After row 40:

7. Count the results. `DONE` + `NOT FOUND` + `DUPLICATE` + `CHECK` must equal 40. If not, do the rows with an empty Result.
8. Report the four counts, and list every row that is not `DONE`. Do not fix those rows yourself.

**Stop and report** if a file is missing or an edit fails twice. Never reword a new heading, guess a close match or fix anything else you notice.

## What I need from you

Send me the **forty headings with their file paths**, plus the **new names or the rule for making them** (for example, "sentence case, no trailing punctuation"). I'll then fill in every row, including the anchors, and check for clashes. If files outside the table link to these headings, tell me where they are, because step 5 won't reach them.
