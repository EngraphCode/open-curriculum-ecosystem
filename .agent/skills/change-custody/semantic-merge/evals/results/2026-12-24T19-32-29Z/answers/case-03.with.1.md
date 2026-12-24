The merged field notes come to 42 lines against the limit of 45, so the size check should pass without raising the limit or cutting an entry. I haven't saved or run anything.

- **Entries from 7 to 10 December:** `main` moved these four to the archive on 18 December, so I left them out of the field notes. The archive has the base copy of each one word for word.
- **Later entries:** all six are kept unchanged, three from your branch and three from `main`.
- **The waiting list:** git's conflict could easily hide this one. Your branch had corrected the 9 December entry to sort by `paper_line` alone, but `main` had already archived the older advice and copied it into `docs/how-it-works.md`. I moved your correction into that page, so it needs saving too.

I left the archive as it is, because it says it is a word-for-word record. Its 9 December entry therefore still gives the old sort order, but its table points to the corrected page.

## Files to save

**`.agent/memory/active/field-notes.md`**

```markdown
---
fitness_line_limit: 45
---

# Field notes

What we learned while working on the allotment site, oldest first.

## 2026-12-15, Noor: six people got their reminder letter twice

The mail service timed out after it had taken the letter, and our job sent it again.
Send an `Idempotency-Key` with each letter. The service forgets the key after 24
hours, so a job that is started again the next day still sends twice.

## 2026-12-16, Ilse: `booking.e2e` once more

I caught two failures with the clock in the log. Both began in the last second of a minute. The page
writes the minute into the booking's name and the test works it out again. Two cases are not
a proof, and I have not changed anything yet.

## 2026-12-16, Noor: the rent of a half plot is rounded down

Half of 75.25 is 37.62 and not 37.63. The committee settled it in 2019 (minutes of 4
June, item 6), after a complaint. The spreadsheet that we replaced rounded up, so 22
old bills differ by a penny.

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

**`docs/how-it-works.md`**

```markdown
# How it works

## The map

The first drawing waits for `document.fonts.ready`. Without that, Safari clears the canvas when the
fonts have loaded. A fixed delay is no cure: 200 ms was enough on one machine and not on another.

## The council's list

One person can be in it twice, as `N1 1AA` and as `N11AA` (14 of 912 rows in December 2026). We compare
without the space and store what the council wrote, because their office matches our letters on it.

## The waiting list

Sort by `paper_line` alone: the committee goes by the paper list. `joined_on` is the day on which a form
was typed in, and for nine people that is weeks after they joined. Sorting by `joined_on` alone also
shuffles the 31 people who joined on the opening day, 3 March 2025.
```

## Commands

Save both files first, then run these from the root of the repository, with the merge still open:

```sh
# 1. Expect the same list as in what-git-says.txt, plus your edit to docs/how-it-works.md
git status --short

# 2. Expect no output: no conflict markers left
grep -nE '^(<<<<<<<|=======|>>>>>>>)' .agent/memory/active/field-notes.md docs/how-it-works.md

# 3. Expect 42 lines, then a green check
wc -l .agent/memory/active/field-notes.md
pnpm size-check

# 4. See which order the code really uses
git grep -nE 'joined_on|paper_line' -- src

# 5. Stage the two files and read what will change on your branch
git add .agent/memory/active/field-notes.md docs/how-it-works.md
git diff --cached

# 6. Finish the merge, then expect two parent hashes
git commit --no-edit
git log -1 --format=%P
```

**Check step 4 before you commit.** The code isn't in this folder, so I can't tell whether it already sorts by `paper_line` alone. If it still uses `joined_on` first, those nine people may be in the wrong place on the list, and the code needs its own fix.

Before you push, run your usual tests, since the merge also brings in a change to `src/map/tiles.ts` that I couldn't see. Ask Noor or Ilse to read the merged notes and the waiting list paragraph too. I found nothing lost, but a second reader may catch something I missed.
