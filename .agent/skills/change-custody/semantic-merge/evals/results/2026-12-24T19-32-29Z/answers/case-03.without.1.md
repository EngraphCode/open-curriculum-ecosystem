Both files below are ready to save. The merged notes come to 42 lines against the limit of 45 by my count; I couldn't run the size check.

`main` had moved the four entries from 7 to 10 December into `docs/` and the archive, while your branch had kept them and corrected one. I took the move and kept every newer entry from both sides, word for word and oldest first.

The correction is to the waiting list: sort by `paper_line` alone. `docs/how-it-works.md` still gives the old rule, so I put the correction there.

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

Sorted by `paper_line` alone, because the committee goes by the paper list. `joined_on` is the day on
which a form was typed in, and for nine people that is weeks after they joined. It also cannot put the
31 people who joined on the opening day, 3 March 2025, in order.
```

**Commands**, from the root of the repository, with the merge still open and both files saved:

```sh
git grep -n -e paper_line -e joined_on -- src
pnpm size-check
git add .agent/memory/active/field-notes.md docs/how-it-works.md
git status --short
git commit --no-edit
git push
```

- **Check the first command's output:** the code that sorts the waiting list isn't in this folder, so I couldn't confirm that it uses `paper_line` alone. If it still sorts by `joined_on` first, the page will describe the right rule but not what the site does.
- **Stop before `git add` if the size check is still red.**
- **The archive stays as `main` has it:** it is labelled a word-for-word copy, so it still shows the old sorting rule. Its table sends readers to the corrected page.
