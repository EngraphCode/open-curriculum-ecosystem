The working directory is empty and no headings came through with your message, so I wrote these steps to work from a rename table. The small agent only copies from the table and never has to think up a name.

**Inputs to give the agent**
- `FILES`: the full paths of the files it may edit.
- `TABLE`: 40 rows, each with `number | file | old heading line | new heading line`. Heading lines include the `#` marks and match the file exactly.

**Steps**
```
Follow these steps in order. Do not skip, combine, or add steps.
Edit only the files in FILES. Never invent or improve a heading.

1. Count the rows in TABLE. If there are not exactly 40, stop and report the count.
2. Check that no old heading appears twice for the same file, and no new
   heading appears twice for the same file. If one does, stop and report the rows.
3. For each row, search its file for a line exactly equal to the old heading.
   Ignore lines inside code blocks. Record the number of matches.
4. If any row does not have exactly 1 match, stop. Change nothing.
   Report each such row number and its match count.
5. For each row, search its file for a line exactly equal to the new heading.
   If any exists, stop. Change nothing. Report the row numbers.
6. Take the rows in order, 1 to 40. For each row:
   a. Replace the whole old heading line with the new heading line.
   b. Change nothing else, including the text below the heading.
   c. If the edit fails, stop and report the row number and the error.
7. For each row, search its file again. The old heading line must have
   0 matches and the new heading line exactly 1. Record PASS or FAIL.
8. Search FILES for links to the old headings: "#" plus the old heading in
   lowercase, punctuation removed, spaces turned into hyphens.
   Do not edit these links. List each one as file:line.
9. Report exactly this, then stop:
   Renamed: <number of PASS rows> of 40
   Failed: <row numbers, or "none">
   Links to old headings: <file:line list, or "none">
```

Step 4 is there so a mistake in the table is caught before anything is edited. Step 8 only reports links, because fixing them needs judgment about how your site builds its anchors.

Send me the forty headings, or the file path, plus what's wrong with the current names. I'll then fill in the table, which is the part that shouldn't be left to a cheap agent.
