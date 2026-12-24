The conflict is settled and the file comes to 42 lines against its limit of 45, with no entry lost. I haven't run anything; the line count and comparisons come from reading the three copies.

- **What clashed:** `main` moved the four entries from 7 to 10 December into an archive and added three new ones. Your branch still had those four and added three of its own.
- **What I kept:** all six new entries, word for word and oldest first. Where two share a date, Ilse's comes first; the notes don't say which was written earlier.
- **What left the file:** the four old entries. The archive that arrives with `main` has them word for word, and their main points are in `docs/how-it-works.md` and `docs/known-faults.md`. Removing them is also what cures the size check.

## The one file to change

Save this as `.agent/memory/active/field-notes.md`, replacing everything in it:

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

## The commands

Run these from the root of the repository, on `feat/rent-letters`, with the merge still open and the file saved. First, the checks:

```sh
F=.agent/memory/active/field-notes.md
A=.agent/memory/active/archive/field-notes-2026-12-07-to-10.md
diff <(git show :1:$F | tail -n +9) <(tail -n +13 $A)
git show :3:$F | diff - $F
git show :2:$F | diff - $F
pnpm size-check
```

1. The first `diff` compares the old entries with the archive and should print nothing.
2. The second compares `main` with the result. It should show only added lines (`>`): your branch's three entries.
3. The third compares your branch with the result. The only removed lines (`<`) should be the four archived entries.
4. `pnpm size-check` should no longer list the field notes.

If all four are as described, finish the merge:

```sh
git add $F
git commit --no-edit
git log -1 --format='%h %p'
git show HEAD:$F
```

The `git log` line should show three hashes: the merge and its two parents. Ask Noor or Ilse to read the final text before you push, because I can't vouch for my own merge as well as a second reader can. Then:

```sh
git push
```

## Worth knowing

- **Only three lines are spare.** The next entry will probably put the check back in the red, so some of these six will soon need moving into the docs, as `main` did with the older ones.
- **I haven't seen `src/map/tiles.ts`.** Git merged it without a conflict, but it isn't in this folder, so run your usual tests before you push.
