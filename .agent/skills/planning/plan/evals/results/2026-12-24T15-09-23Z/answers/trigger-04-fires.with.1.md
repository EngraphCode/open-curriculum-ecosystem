The forty headings weren't in your message, and the working directory is empty, so I can't fill in the names yet. The steps below are complete apart from the table, which I've left for the real names so the agent never has to invent one.

**Table: one row per heading, 1 to 40**

| Row | File (full path) | Line | Old line (exact, with `#` marks) | New line (exact, with `#` marks) | Old anchor | New anchor |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| … | | | | | | |
| 40 | | | | | | |

**Steps for the agent**

1. Count the table rows. If there are not exactly 40, or any cell is empty, change nothing, report `STOP: table incomplete`, and end.
2. For each row, 1 to 40, read the given line of the given file. Compare it with "Old line", character for character.
3. If any row does not match, change nothing, report `STOP: mismatch` with every failing row number and the text found, and end.
4. For each row, 1 to 40, replace the whole of that line with "New line". Do not add or remove lines.
5. For each row, 1 to 40, read that line again. If it is not exactly "New line", report `STOP: row N not written`, and end.
6. Search every `.md` file in the repository for links ending in `#` plus an "Old anchor", immediately followed by `)`. List each hit as file, line, link and row number. Do not edit them.
7. Report `DONE: 40 of 40 renamed`, followed by the list from step 6, or `no links found`. End.

**Rules throughout**

- Change only the 40 listed lines.
- Do not correct spelling, capitals or punctuation, even if they look wrong.
- Do not commit.
- If anything happens that these steps do not cover, report `STOP:` with what happened, and end.

Step 6 only lists links because the same anchor can exist in several files, so deciding which links to update takes judgement. Once the headings are known, I can turn those links into exact replacements too.

**Please send me the forty headings or the path to their file, plus the new names or the rule for making them.** I'll then fill in the table, checking for duplicates and broken links. If there's only a rule, I'll work out all forty names myself so the agent just copies them.
