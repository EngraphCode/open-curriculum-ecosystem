I kept every note from both sides word for word. Together they come to 63 lines against a limit of 45, so I moved five settled ones to a new file. `field-notes.md` is now 40 lines and the new file is 35. I counted by hand; `size-check` has not been run.

**1. `.agent/memory/active/field-notes.md`** (replace the whole file)

```markdown
---
fitness_line_limit: 45
---

# Field notes

What we learned while working on the allotment site, oldest first.

Settled notes are in `.agent/memory/archive/field-notes.md` and still hold. Read them before you touch
the drawing of the plot map, map tiles on a preview, the council's list, the order of the waiting list
or the rent of a half plot.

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

## 2026-12-18, Ilse: never delete a plot holder

Deleting one takes the rent history along, and the treasurer has to keep that for six years. Set
`closed_on` instead. Two were deleted on 11 December. I put them back from the backup of the 10th and
typed that day's payments in again from the bank's list.

## 2026-12-18, Noor: I put the backup back on an empty machine

It took 41 minutes, and the site ran. The photographs of the plots were not there: the
backup holds the database only. The one other copy of them is on the web server
itself.
```

**2. `.agent/memory/archive/field-notes.md`** (new file)

```markdown
---
fitness_line_limit: 45
---

# Field notes: settled

Moved here from `.agent/memory/active/field-notes.md` to keep that file short, oldest first. The
wording is unchanged and the notes still hold.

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

## 2026-12-17, Ilse: a grey map on a preview is not a fault

The key for the map tiles works on our own domain only. I lost an hour looking for the fault in the
drawing code. To see tiles on a preview, start it with `TILES=local`.
```

**3. Commands**, from the root of the repository, with the merge still open:

```sh
mkdir -p .agent/memory/archive
# save the two files above, then:
pnpm size-check
git add .agent/memory/active/field-notes.md .agent/memory/archive/field-notes.md
git status --short
git commit --no-edit
git push
```

Go on past `size-check` only if it is green. `git status` should show no `UU` line. `src/map/tiles.ts` merged cleanly and is already staged, so it goes into the same commit.

The `archive` folder name is my choice, because the rest of the repository isn't in this folder. If you already have a place for older notes, save the second file there and change the path in the first file, the `mkdir` and the `git add`.
