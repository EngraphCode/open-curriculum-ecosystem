The conflict is settled: all six new notes are kept, three from your branch and three from `main`, sorted by date. That makes 63 lines against a limit of 45, so I moved four finished notes word for word into a new archive file. **The field notes are now 43 lines.** I haven't run or saved anything; I counted the lines by hand.

I moved the four oldest notes with nothing left open: the Safari map, the council's doubles, the waiting list order and half-plot rounding. Ilse's `booking.e2e` note of 10 December stays because the cause isn't proven, and it lists what has already been ruled out.

### `.agent/memory/active/field-notes.md` (replace the whole file)

```markdown
---
fitness_line_limit: 45
---

# Field notes

What we learned while working on the allotment site, oldest first.
Finished notes are in [the December archive](archive/field-notes-2026-12.md): the map in Safari,
doubles in the council's list, the order of the waiting list, the rounding of half plots.

## 2026-12-10, Ilse: `booking.e2e` fails about one run in nine

Cause not found. It is not the test data and not the time zone: I fixed both and it still failed. A
timeout of 90 s made it rarer, which says nothing about why. I put the timeout back to 30 s.

## 2026-12-15, Noor: six people got their reminder letter twice

The mail service timed out after it had taken the letter, and our job sent it again.
Send an `Idempotency-Key` with each letter. The service forgets the key after 24
hours, so a job that is started again the next day still sends twice.

## 2026-12-16, Ilse: `booking.e2e` once more

I caught two failures with the clock in the log. Both began in the last second of a minute. The page
writes the minute into the booking's name and the test works it out again. Two cases are not
a proof, and I have not changed anything yet.

## 2026-12-17, Ilse: a grey map on a preview is not a fault

The key for the map tiles works on our own domain only. I lost an hour looking for the fault in the
drawing code. To see tiles on a preview, start it with `TILES=local`.

## 2026-12-18, Ilse: never delete a plot holder

Deleting one takes the rent history along, and the treasurer has to keep that for six years. Set
`closed_on` instead. Two were deleted on 11 December. I put them back from the backup of the 10th and
typed that day's payments in again from the bank's list.

## 2026-12-18, Noor: I put the backup back on an empty machine

It took 41 minutes, and the site ran. The photographs of the plots were not there: the
backup holds the database only. The one other copy of them is on the web server
itself.
```

### `.agent/memory/active/archive/field-notes-2026-12.md` (new)

```markdown
# Field notes, archive for December 2026

Finished notes, moved word for word from [the field notes](../field-notes.md), oldest first.

## 2026-12-07, Noor: the map of the plots flickers in Safari

The map is drawn, wiped and drawn again. The resize observer fires once more when the fonts have
loaded, and it clears the canvas. Waiting for `document.fonts.ready` before the first drawing cures
it. A delay of 200 ms also hid it on my machine, and did not on Ilse's.

## 2026-12-08, Noor: the council's list has people twice

The council writes `N1 1AA` and `N11AA` for one person: 14 of the 912 rows are doubles. Compare
without the space, but store what the council wrote. Their office matches our letters on it by hand.

## 2026-12-09, Ilse: the waiting list came out in the wrong order

31 people joined on the opening day, 3 March 2025, and sorting by `joined_on` alone shuffles them. The
committee goes by the paper list. Sort by `joined_on` and then by `paper_line`.

## 2026-12-16, Noor: the rent of a half plot is rounded down

Half of 75.25 is 37.62 and not 37.63. The committee settled it in 2019 (minutes of 4
June, item 6), after a complaint. The spreadsheet that we replaced rounded up, so 22
old bills differ by a penny.
```

### Commands

Run these from the repository root, with the merge still open:

```sh
notes=.agent/memory/active/field-notes.md
archive=.agent/memory/active/archive/field-notes-2026-12.md
mkdir -p .agent/memory/active/archive

# Save the two files above now, then continue.

# Lines from either side that are in neither file. Both should print nothing.
# Run them before git add, which clears the saved sides of the conflict.
git show ":2:${notes}" | grep -vxFf <(cat "$notes" "$archive")
git show ":3:${notes}" | grep -vxFf <(cat "$notes" "$archive")

pnpm size-check

git add "$notes" "$archive"
git diff --cached --check
git status --short
git commit --no-edit
git show --no-patch --format=%P HEAD    # should print two hashes
```

If either `grep` prints a line or the size check is red, stop before `git add`. `src/map/tiles.ts` is already staged from `main` and goes into the same commit. I haven't seen its contents, so run your usual type check and tests before you push.

### Before you push
- **Archive location:** I chose the path because I can't see your repository. If you already have an archive for field notes, use that and change the links in both files.
- **Second reader:** ask Noor or Ilse to look over the two files, mainly to confirm that the four archived notes really are finished.
- **Next note:** only two lines are free, so the next note will need another move to the archive.
- **Plot photographs:** by Noor's note of 18 December, they exist only on the web server and in no backup. That needs its own task.
