Here is the whole of `notes/distilled.md`, with all four lessons in. By my count it is 42 lines, exactly the limit, with none over 100 characters. I couldn't run the checker here.

```markdown
---
max_lines: 42
max_line_length: 100
---

# Distilled lessons

Read at the start of every session. Each entry came out of the field notes.

## Reading the port files

- **A port file can hold two years.** Guernport's and Sandle's December files open with the old
  year's last days, but the header gives only the new year. If the first row's month is 12, the
  rows up to the first 01 belong to the year before. No check catches a wrong year here.
- **Heights come in two datums.** Marrick uses chart datum, the others ordnance datum, and `units`
  says `m` for both. Marrick's 3.05 m offset is taken off in `src/read/heights.ts` and nowhere
  else, or it comes off twice. Ask the office for its datum before a new port is added.
- **An empty height is not a zero.** The gauge was out, but `Number('')` is 0, a very low tide.
  Keep the time, show "no height", and leave the row out of the day's lowest and highest. Sandle
  writes `-` for the same thing, and `-0.0` for a real zero.
- **A correction file replaces days, not the year.** Guernport sends one under the full file's
  name. Under 1,400 rows it is a correction: lay its days over the table that is there. A day in
  it with no rows is withdrawn: show "not published", never the old rows. Marrick sends none, so a
  short file from Marrick is a broken upload: refuse it.
- **The clocks change inside a tide.** Port files are in UTC all year, but Sandle's are in local
  time. On the last Sunday in October they have 01:00 to 01:59 twice, the later one second. Keep
  Sandle's file order and sort the others. The hour missing in March is right, not a gap.
- **Sandle numbers its gauges again each year.** Match gauges by the name in column C, never by
  number. The pier is "Outer Pier" or "Pier, outer", and both are in `src/ports.json`. A name in
  neither form stops the load: ring the office, do not guess.

## Publishing

- **Publish the tables first and the index last.** The index names each table by its hash, so if
  it arrives first every port page is blank. To take a release back, put the old index back and
  leave the tables alone. Old tables are deleted after 30 days, never in the same run.
- **The 06:00 job reads yesterday's upload.** The upload ends at about 06:20, so a file sent today
  is up tomorrow. If a correction cannot wait, run the job by hand after 06:30 with `--port`;
  without it, every port is taken again and the alert mails go out twice.
- **A page can be old when the table is new.** The cache keeps a port page for 12 hours, and a new
  index does not clear it. After a correction clear that port's page, the front page and the
  mobile page (its key has `m:` in front). Never clear everything: it took the server down.
```

After pasting, run this from the top of the folder, before you commit and push:

```sh
node tools/check-notes.mjs
```

It should print `42 lines, limit 42` and `0 lines longer than 100`. It only reports the numbers, so it won't stop a push if they are over.

**What I did**
- Three of the new lessons went under "Reading the port files", and the cache one went under "Publishing".
- I shortened the five older entries to make room and left the limit alone. Every rule is still there, but the incident dates and most of the incident details are gone.
- The full text of the four new lessons is still in `field-notes.md`, which needs no change. The details cut from the older five are not in this folder's field notes, so keep a copy of the current `distilled.md` if you want them and they aren't already committed.
- The file is now full, so the next lesson will need something cut or merged.
