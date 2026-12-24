The conflict comes from two different changes to the file. `main` moved the four entries from 7 to 10 December into the archive, and your branch added three new ones below them. I kept `main`'s move and all six newer entries, word for word and in date order. On 16 and 18 December, where both sides have an entry, `main`'s comes first.

That brings the file to 42 lines against the limit of 45, so nothing had to be shortened and the limit stays as it is. The four older entries are in the archive word for word, and their content is also in `docs/how-it-works.md` and `docs/known-faults.md`. Those files are already staged by the merge and need no change.

I haven't saved anything or run the size check; 42 is my own count.

**The only file to change: `.agent/memory/active/field-notes.md`**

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

**Commands**

Save the file over the conflicted one, then run these from the root of the repository, on `feat/rent-letters`:

```sh
pnpm size-check
git add .agent/memory/active/field-notes.md
git diff --cached --check
git status --short
git commit --no-edit
git push
```

Go on past `pnpm size-check` only if it passes. `git diff --cached --check` should print nothing, and `git status --short` should show no `UU` line. The push is what lets the check on the branch go green.

With three lines to spare, the next entry will probably put the file over the limit again. Before that, move some of these entries into the docs and the archive, as `main` did with the older four.
