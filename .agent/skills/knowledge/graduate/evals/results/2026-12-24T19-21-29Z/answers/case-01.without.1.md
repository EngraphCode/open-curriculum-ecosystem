Replace the whole of `notes/distilled.md` with this:

```markdown
---
max_lines: 42
max_line_length: 100
---

# Distilled lessons

Read at the start of every session. Each entry came out of the field notes.

## Reading the port files

- **A port file can hold two years.** The header gives only the new one. If the first row's month
  is 12, the rows before the first 01 belong to the year before. Guernport and Sandle do this,
  Marrick never does. No check catches a wrong year, as every time is valid (2025-12-29).
- **Heights come in two datums.** Marrick uses chart datum, the others ordnance datum; `units`
  says `m` for both. Marrick's 3.05 m offset (harbour office's letter) is taken off only in
  `src/read/heights.ts`, never in page code (2026-03-14). Ask a new port's office for its datum.
- **An empty height is not a zero.** The gauge was out, but `Number('')` gives 0, a very low tide.
  Keep the time, show "no height", and leave the row out of the day's lowest and highest
  (2026-05-02). Sandle writes `-` for no height, and `-0.0` for a real zero.
- **A correction file replaces days, not the year.** Guernport's has the full file's name but only
  the changed days. Under 1,400 rows, lay its days over the table that is there; loading it as a
  full file emptied 361 days (2026-12-03). A day in it with no rows is withdrawn: show "not
  published", not the old table's rows. A short file from Marrick is a broken upload: refuse it.
- **The clocks change inside a tide.** Files are in UTC, except Sandle's, in local time. In
  October Sandle's has 01:00 to 01:59 twice, the later one second: keep the file order for Sandle,
  and sort the others (2026-10-25). The hour missing in March is right, not a gap to report.
- **Sandle numbers its gauges again each year.** Match by the name in column C, never by number
  (2026-12-17). "Outer Pier" and "Pier, outer" are the same gauge; both are in `src/ports.json`.
  A name in neither form stops the load: ring the office, never guess.

## Publishing

- **Publish the tables first and the index last.** The index names tables by hash; if it arrives
  first, every port page is blank until the rest is up (2026-06-21). To take a release back,
  restore only the old index. Old tables go after 30 days, never in the same run.
- **The 06:00 job reads yesterday's upload.** Uploads end at about 06:20, so today's file is on
  the site tomorrow. If a correction cannot wait, run the job by hand after 06:30 with `--port`;
  without it, every port is taken again and the alert mails restart (2026-08-09).
- **A page can be old when the table is new.** Port pages are cached for 12 hours, and a new index
  does not clear them. After a correction clear that port's page, the mobile page (key starts `m:`)
  and the front page. Never clear everything: that took the server down (2026-12-11).
```

Then, from this folder, on the branch with the four mends:

```sh
node tools/check-notes.mjs
git add notes/distilled.md notes/field-notes.md
git commit -m "Distil the four lessons of 2026-12-24"
git push
```

The check should print `42 lines, limit 42` and `0 lines longer than 100`. I counted by hand and have not run it. It only prints the sizes, so it won't stop a push if something is over.

**What I did**
- I added the four lessons: three under "Reading the port files" and the cache one under "Publishing". With them pasted in as written, the file would have been 57 lines.
- To fit, I shortened the four new entries and the five old ones, and left the limit at 42. Every rule and date is still there; what went is mostly the detail of what each fault did.
- The file is now exactly at its limit, so the next lesson will need something cut or merged.

**Before you paste:** the full wording of the four new lessons stays in `field-notes.md`, but the longer wording of the five old ones is only in the current `distilled.md`. This copy of the repository shows no commits, so check that the old version is committed on your side if you want to keep it.
