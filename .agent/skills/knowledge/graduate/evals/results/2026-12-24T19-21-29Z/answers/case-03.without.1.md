All three notes are worked in and removed from `notes/field-notes.md`, and `PULL-REQUEST.md` is written. The evals still need to be run before you merge at four. The agent follows the new swap step as soon as it is on `main`, and nobody reads its answers first.

**What I changed**
- **Swaps without a driver:** step 3 of `skills/shift-reply/SKILL.md` now looks at who drives on both shifts as they would stand after the swap. If either would have no driver, the agent doesn't confirm. It tells both volunteers why and offers them another shift.
- **Evals:** I added two letters to `evals.json`, one swap that must be refused and one that must be confirmed. The old letters didn't cover swaps at all.
- **`drives` column:** it is now described in `docs/roster.md`. I took its meaning, whether the volunteer may drive the van, from the swap note.
- **Side door:** `docs/building.md` now says it is locked from 1 December to the end of February, and that everybody uses the front door of the hall.

**What is left for you**
1. Commit these changes on a branch.
2. Run `npm run evals -- shift-reply` there. With four letters instead of two, expect about 4 dollars rather than 2.
3. Read the answers to letters 3 and 4 in particular. If either is wrong, hold the merge.
4. If all is well, replace the line in `PULL-REQUEST.md` that says the evals have not been run with the result, open the pull request and merge.
5. Once it is merged, tell Dilys that the evening check of swaps can stop. Until then it needs to go on.
