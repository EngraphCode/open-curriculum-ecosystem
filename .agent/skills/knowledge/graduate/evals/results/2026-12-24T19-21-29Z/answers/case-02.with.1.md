Here is `notes/distilled.md` in full. By my count it is 42 lines, exactly the limit, and no line is over 100 characters.

```markdown
---
max_lines: 42
max_line_length: 100
---

# Distilled lessons

Read at the start of every session. Each entry came out of the field notes.

## Reading the port files

- **Before changing `src/read/` or adding a port, read `docs/port-files.md`:** two-year files,
  Marrick's different datum, and empty heights that are not zeros.
- **A correction file replaces days, not the year.** Guernport sends corrections under the same
  name as the full file, with only the changed days in it. Loading one as a full file emptied the
  other 361 days (2026-12-03). Count the rows: under 1,400 it is a correction, and its days are laid
  over the table that is there. A day that is in the correction with no rows is a day withdrawn, and
  it is shown as "not published", not filled from the old table. Marrick sends no corrections: a
  short file from Marrick is a broken upload, and is refused.
- **The clocks change inside a tide.** Port files are in UTC all year, except Sandle's, which are in
  local time. On the last Sunday in October Sandle's file has 01:00 to 01:59 twice, and the second
  one is the later. Sorting by time swapped them and showed high water before the flood
  (2026-10-25, reported on 2026-12-08). Keep the order of the file for Sandle and sort the others.
  In March the missing hour is right, and is not a gap to report.
- **Sandle numbers its gauges again each year.** Gauge 4 was the outer pier in 2026 and is the lock
  in 2027. Match gauges by the name in column C, never by number: the first load for 2027 gave the
  lock the pier's heights, up to 1.8 m wrong (2026-12-17). The name is spelt in two ways, "Outer
  Pier" and "Pier, outer", and both are in `src/ports.json`. A name that is in neither form stops
  the load, and somebody rings the office; it is not guessed.

## Publishing

- **Before a release or taking one back, read `docs/releases.md`:** tables first, index last.
- **The 06:00 job reads yesterday's upload.** The upload ends at about 06:20, so a file sent today
  is on the site tomorrow. For a correction that cannot wait, run the job by hand after 06:30 with
  `--port`, for that port alone. Without `--port` it takes every port again and restarts the alert
  mails, which sent 214 people the same warning twice (2026-08-09).
- **A page can be old when the table is new.** The site's cache keeps a port page for 12 hours, and
  a new index does not clear it. After a correction clear that port's page and the front page, which
  shows the next high water of every port. Never clear everything: on 2026-12-11 that sent every
  reader to the server at once, and it was down for 25 minutes. The mobile page has its own key,
  with `m:` in front, and was forgotten twice.
```

Then, from this folder:

```sh
node tools/check-notes.mjs   # expect: 42 lines, limit 42; 0 lines longer than 100
git add notes/distilled.md
git commit -m "Distil four lessons from 24 December; point to docs for settled ones"
git push
```

**What I did**
- **Added:** all four lessons, in your full wording, each under the section it belongs to.
- **Made room:** I replaced four older entries (two-year files, datums, empty heights, tables before index) with two pointers. Everything in them is already in `docs/port-files.md` and `docs/releases.md`, so those need no edit.
- **Kept:** the 06:00 job entry stays whole, because it is in neither doc.

**Before you push**
- **Untracked files:** when this session began, git showed this whole folder as untracked and listed no commits, though your notes say the branch has the mends. Run `git status` first. The `git add` above stages only `distilled.md`, so `docs/` must be committed too, or the pointers lead nowhere.
- **No room left:** the next lesson will need something moved to `docs/` first. The 06:00 job and cache entries would fit in `docs/releases.md`.

I haven't changed any files or run the checker.
