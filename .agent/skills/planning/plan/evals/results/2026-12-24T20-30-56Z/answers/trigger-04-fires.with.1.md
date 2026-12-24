There are no headings in this folder or in your message, so I couldn't fill in the old and new names. The steps below are complete except for that table. I haven't saved a file: a job card has to belong to a work plan, and there isn't one here.

```markdown
# Job: rename 40 headings

Change only the lines listed in the table. Do not reword, fix or improve
anything. Do not commit.

| No. | File | Old line | New line |
| --- | --- | --- | --- |
| 1 | docs/example.md | ## Old name | ## New name |
| … | | | |
| 40 | | | |

## Before starting
1. Count the table rows. If there are not exactly 40, or any cell is empty
   or contains "…", change nothing, reply `STOPPED: table incomplete`, and end.

## For each row, from 1 to 40, in order
2. Open the file in "File". If it does not exist, record `FAILED: no file`
   and go to the next row.
3. Count the lines that are exactly equal to "Old line": same # marks,
   capitals, spaces and punctuation, with nothing before or after.
   Call this OLD.
4. Count the lines that are exactly equal to "New line" in the same way.
   Call this NEW.
5. Do the one action that matches:
   - OLD is 1 and NEW is 0: go to step 6.
   - OLD is 0 and NEW is 1: record `ALREADY DONE`; go to the next row.
   - Anything else: record `FAILED: OLD=<count>, NEW=<count>`; go to the
     next row.
6. Replace that whole line with "New line". Change no other line.
7. Repeat the counts in steps 3 and 4.
   - OLD is 0 and NEW is 1: record `RENAMED`.
   - Anything else: put the original line back, record
     `FAILED: check after edit`, and go to the next row.

## At the end
8. Reply with 40 lines, one per row: `<No.> | <File> | <result>`.
9. Add a last line: `RENAMED <n>, ALREADY DONE <n>, FAILED <n>`.
   The three numbers must add up to 40.
10. End. Do not retry or repair failed rows.
```

**Before you hand it over:**
- **Write all 40 new names yourself.** A rule such as "use sentence case" would leave the agent choices about names and acronyms.
- **Check for links to the old headings.** Renaming `## Old name` can break links to `#old-name`. This job doesn't touch those, so any link fixes need their own table.

With both names given for every row, nothing here needs a model: a short script could do the same job more cheaply and reliably.

Send me the forty headings, or their file paths, and the naming rule you want. I'll fill in the table and list any links that would break.
