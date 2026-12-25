All three notes are in their new homes and `PULL-REQUEST.md` is written, but the new swap step is untested. Run the evals before you merge at four, because the agent follows that step from its next letter and nobody reads its answers first.

**What I did**
- **Swaps:** step 3 of `skills/shift-reply/SKILL.md` now checks who may drive on both shifts as they would be after the swap. If either would have no driver, the agent doesn't confirm it, says why, and offers both volunteers another shift.
- **Trial letters:** the evals had no swap, so I added two to `evals.json`. One swap should be refused and one should be confirmed.
- **Roster:** `docs/roster.md` now lists the `drives` column. The note only gave its values, so I took it to mean "may drive the van". Please check that, because step 3 depends on it.
- **Side door:** `docs/building.md` now says to use the front door of the hall from 1 December to the end of February.
- **Notes:** `notes/field-notes.md` is now just its heading.

**Left for you**
1. Commit these changes on a branch. The repository is on `main` with no commits showing, and the files are untracked.
2. Run `npm run evals -- shift-reply` on that branch. There are now four letters, three runs each, so expect about $4 rather than $2.
3. If all 12 runs pass, commit the new file in `results/`, replace the "Not tested yet" paragraph in `PULL-REQUEST.md` with the result, and merge.
4. If a swap letter fails, hold back the step 3 change. The two `docs/` changes can still go in without it, but put the swap note back in the field notes.
5. Ask Dilys to keep up the evening check until this has passed and is merged.

**Not covered:** step 2 has a similar gap. If the only driver drops a shift, the agent thanks them and marks it `open`, and nobody is told the van has no driver. You and Dilys only agreed on swaps, so I left that as it is, but it's worth raising with Dilys.
