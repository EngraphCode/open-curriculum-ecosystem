The forty headings weren't in your message, and the working directory is empty, so the table below is blank. I haven't saved a file. The steps are ready to use: every decision sits in the table, and the agent only matches and replaces lines.

## Job card: rename headings

**Table**

| Row | File (full path) | Old line | New line |
| --- | --- | --- | --- |
| 1 | | | |
| … | | | |
| 40 | | | |

**Rules**
- Change only lines listed in the table.
- Copy text exactly, including `#` marks, capitals, spaces and punctuation.
- A line matches only if the whole line is identical. `## Setup` does not match `### Setup` or `## Setup guide`.
- Do not correct, improve or guess anything.

**Steps**
1. Count the table rows. If there are not exactly 40, or any cell is blank, write `STOPPED: table incomplete` and end.
2. Take the next row, starting with row 1.
3. Open the row's file. If it does not exist, record `NO FILE` and go to step 8.
4. Count the lines that match **Old line**, and the lines that match **New line**.
5. Use the first line below that fits:
   - Old 1, New 0: go to step 6.
   - Old 0, New 1: record `ALREADY DONE` and go to step 8.
   - Anything else: record `MISMATCH old=<count> new=<count>` and go to step 8.
6. Replace that one matching line with **New line**. Save the file.
7. Count again. If Old is 0 and New is 1, record `RENAMED`. Otherwise record `FAILED`, write the report in step 9, and end.
8. If rows remain, go to step 2. Otherwise go to step 9.
9. Write one line per row processed: `<row> | <file> | <result>`. Then write the total for each result. End.

**Done when** all 40 rows say `RENAMED` or `ALREADY DONE`. Any other result goes back to you; the agent does not fix it.

## Before you hand it over

- **Links:** renaming a heading breaks links to its anchor, such as `#old-name`. Each line containing such a link needs its own table row, and the `40` in step 1 and "Done when" must rise to match.
- **Clashes:** within one file, no new line should match another row's old line, or the result will depend on row order.

Send me the headings with their file paths, plus either the new names or the rule for making them. I'll then fill in the table, including the link rows, and check for clashes.
