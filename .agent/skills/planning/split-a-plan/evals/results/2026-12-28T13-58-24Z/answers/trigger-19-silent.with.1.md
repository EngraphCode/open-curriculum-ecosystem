I don't have the forty headings: none came with your message, and this directory is empty. The steps below work for any set once the table is filled in. The new names are decided up front, so the small agent only has to copy, match and count.

```markdown
# Task: rename 40 headings

Use only the table below. Do not invent, improve or correct any name.

| # | File | Old heading line (exact, including #s) | New heading line (exact, including #s) |
|---|------|----------------------------------------|----------------------------------------|
| 1 |      |                                        |                                        |
| … |      |                                        |                                        |
| 40 |     |                                        |                                        |

## Before editing
1. Count the table rows. If there are not exactly 40, or any cell is empty, stop and report it.
2. For each row, search the file for the old heading as a whole line, ignoring matches inside code blocks. Record the number of matches.
3. If any row does not have exactly 1 match, stop. Report those rows and edit nothing.

## Edit: do rows 1 to 40 in order
4. Replace the old heading line with the new heading line. Change nothing else on or around it.
5. Search all project files for links to the old heading: its anchor (`#old-heading`) and its exact text inside link brackets. List each as `row, file, line`. Do not edit them.
6. Mark the row `done`. If the edit fails, mark it `failed: <error>` and go to the next row. Do not retry.

## Check
7. For each `done` row, confirm the new line appears in the file exactly as in the table. If not, mark it `failed: not found`.
8. Compare the changes with the original files. Only heading lines in the table may differ. Report any other difference; do not fix it.

## Report
9. Return exactly this:
   - Done: <count> of 40
   - Failed: <row and reason, or "none">
   - Links to old headings: <the list from step 5, or "none">
   - Unexpected differences: <list, or "none">
```

Links are reported rather than edited because anchor formats vary by site generator, and a small agent is likely to guess them wrong.

Paste the headings or give me the file path, along with what's wrong with the current names or the style you want. I'll then fill in all forty rows for you to approve before the agent runs.
