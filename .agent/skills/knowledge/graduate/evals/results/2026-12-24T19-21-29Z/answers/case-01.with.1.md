The four lessons are in, word for word, and `notes/distilled.md` comes to 42 lines, which is its limit. Adding them took it to 57 or more, so I moved four older lessons to `README.md` instead of cutting facts. I haven't changed any files or run the check; I counted the lines by hand.

**1. Replace the whole of `notes/distilled.md` with:**

```markdown
---
max_lines: 42
max_line_length: 100
---

# Distilled lessons

Read at the start of every session. Each entry came out of the field notes.

## Reading the port files

- **A port file can hold two years.** A file sent in December opens with the last days of the old
  year, but its header gives only the new one. Look at the month of the first row: if it is 12, the
  rows up to the first 01 belong to the year before. Guernport and Sandle do this, Marrick never
  does. Taking the header's year for every row put five days of high water twelve months out
  (2025-12-29). No check saw it, because every time was a valid time.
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
- **Before you touch a height or add a port**, read "Heights" in `README.md`.

## Publishing

- **A page can be old when the table is new.** The site's cache keeps a port page for 12 hours, and
  a new index does not clear it. After a correction clear that port's page and the front page, which
  shows the next high water of every port. Never clear everything: on 2026-12-11 that sent every
  reader to the server at once, and it was down for 25 minutes. The mobile page has its own key,
  with `m:` in front, and was forgotten twice.
- **Before you publish, correct or roll back a table**, read "Publishing" in `README.md`.
```

**2. Add this to the end of `README.md`.** These are the four older lessons, unchanged. Paste it in the same commit, or they are lost from the notes.

```markdown

## Heights

- **Heights come in two datums.** Marrick measures from chart datum, the other ports from ordnance
  datum, and the `units` field says `m` in both. Marrick's offset is 3.05 m, from the harbour
  office's letter. It is taken off in `src/read/heights.ts` and nowhere else: a second correction
  in the page code showed low water at minus 3 m for two days (2026-03-14). Ask the office which
  datum it uses before a new port is added.
- **An empty height is not a zero.** A port leaves the cell empty when its gauge was out.
  `Number('')` is 0, which reads as a very low tide, and a boat was kept in for it (2026-05-02).
  Keep the time, show "no height", and leave the row out of the day's lowest and highest. Sandle
  writes `-` for the same thing, and `-0.0` for a real zero.

## Publishing

- **Publish the tables first and the index last.** The index names each table by its hash, so an
  index that arrives first points at tables that are not there, and every port page is blank until
  the rest is up: eleven minutes on 2026-06-21. To take a release back, put the old index back and
  leave the tables alone. Old tables are deleted after 30 days, never in the same run.
- **The 06:00 job reads yesterday's upload.** The upload ends at about 06:20, so a file sent today
  is on the site tomorrow. For a correction that cannot wait, run the job by hand after 06:30 with
  `--port`, for that port alone. Without `--port` it takes every port again and restarts the alert
  mails, which sent 214 people the same warning twice (2026-08-09).
```

**3. Check it from the project folder before you commit and push:**

```sh
node tools/check-notes.mjs
```

It should print:

```
notes/distilled.md: 42 lines, limit 42
notes/distilled.md: 0 lines longer than 100
```

- **What moved:** the lessons on datums, empty heights, publishing order and the 06:00 job. I chose them because they matter when someone changes heights or publishes, and `distilled.md` now points to them at those moments. The catch is that they are no longer read in full at the start of every session.
- **No room left:** the next lesson will need another move, or a higher `max_lines`, which is your decision. The check script only prints the size, so it won't block a push itself.
- **Field notes:** I left `field-notes.md` as it is, so the four lessons are still there too.
