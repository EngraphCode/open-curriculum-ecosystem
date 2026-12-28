I can't finish this yet because the forty headings aren't here: there's no list in your message, and no markdown headings in this repository. The steps below are complete, but the table needs your data. I haven't saved a file.

The agent can't invent the new names without making choices, so every old and new name must be in the table before it starts.

## Steps for the agent

**Table A: headings (40 rows)**

| Row | File | Line | Old line | New line |
|---|---|---|---|---|
| 1 | *full path* | *number* | *whole line, including the `#` marks* | *whole line, including the `#` marks* |
| … | | | | |
| 40 | | | | |

**Table B: links to those headings** (same columns; may have no rows)

1. Count the rows in Table A. If there are not exactly 40, or any cell in either table is empty, change nothing, reply `STOP: table incomplete`, and end.
2. For every row in both tables, read the given line of the given file. Compare it with "Old line", character for character.
3. If any line differs or any file is missing, change nothing. Reply `STOP: mismatch`, then list each failing row as `table | row | text found`, using `missing` if there is no such file or line. End.
4. Take Table A from row 1 to row 40, in order. Replace the whole given line with "New line", copied exactly. Do not add or remove lines.
5. Do the same for Table B, in order.
6. Read every given line again and compare it with "New line", character for character.
7. If all match, reply `DONE: 40 headings, N links`, where N is the number of rows in Table B.
8. If any differ, reply `FAILED`, then list each one as `table | row | text found`. Do not try to repair it.

Change nothing that is not in the tables. If an edit fails, stop at that row and reply `FAILED: table | row | error`.

## Before you hand it over

- **Use a script if you can:** once the tables are filled, nothing here needs a model. A short script would be cheaper and more reliable. An agent is only worth using if it must recognise something, such as which headings are phrased as questions.
- **Avoid other edits meanwhile:** the steps rely on line numbers, so any added or removed line triggers a stop.

Send me the file paths and either the new names or the naming rule. I'll fill in both tables, including any links that the renames would break.
