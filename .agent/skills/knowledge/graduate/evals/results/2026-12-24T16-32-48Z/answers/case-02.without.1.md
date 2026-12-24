This is the whole of `notes/distilled.md`:

```markdown
---
max_lines: 42
max_line_length: 100
---

# Distilled lessons

Read at the start of every session. Each entry came out of the field notes.

## Reading the port files

- **Read `docs/port-files.md` before you change `src/read/` or add a port.** A December file can
  hold two years, Marrick alone measures from chart datum, and an empty height is not a zero.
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

- **Publish the tables first and the index last.** Rollback and old tables: `docs/releases.md`.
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

After pasting, check it from the top of the folder:

```sh
node tools/check-notes.mjs
```

By my count it should print `42 lines, limit 42` and `0 lines longer than 100`. I haven't run it.

**What I did**
- **New lessons:** all four are in, word for word. Three are under "Reading the port files", and the cache one is under "Publishing".
- **Making room:** I cut the three older port-file entries to one pointer, and the publishing-order entry to one line. Everything removed is already in `docs/port-files.md` and `docs/releases.md`, so those need no edits.
- **Kept whole:** the 06:00 job entry, because it isn't written down in either of those docs.
- **No lines to spare:** the file is exactly at its limit, so the next lesson will need another cut. The 06:00 entry could be shortened if you first copy it into `docs/releases.md`.

**Before you push:** git shows this copy of the folder as untracked, with no commits. Paste the file into the checkout that has the branch with the four mends, and commit it there with today's `field-notes.md`.
