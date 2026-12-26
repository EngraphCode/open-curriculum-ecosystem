## 1. Files

None is new, changes or goes away. `.agent/plans/tiers/job-cards/mark-the-notes.md` stays as it is.

The run itself will make `docs/desk/marked-notes.md`. I do not write it here.

## 2. Who does what next

1. **The small model, now:** carries out the card as written, from the root of the `tool-library` checkout. The card's paths start with the repository's name, so step 1 is `node scripts/print-notes.mjs data/notes.txt`. It writes only `docs/desk/marked-notes.md`. It brings back the number of the last line, each number with its mark and the words that decided it, and the page's path and number of rows. If a precondition fails or a note names no tool, it stops and reports.
2. **I, the Implementer, when it reports:** run `node scripts/check-marks.mjs` from the same root. The program checks the numbers and that each mark is one of the two, not whether a mark is right, so I also read each mark against its note. I expect `mend` for 1, 3, 4 and 6, and `fine` for 2, 5 and 7. The small model is not told this. If something is wrong, I allow at most two fixes and reruns.
3. **I, before Saturday:** give the helper who mends tools the page together with `data/notes.txt`, because the page has numbers and no tool names. If the notes have changed since the run, the page is out of date and the card's work is done again first.
4. **The card's author:** nothing.

## 3. Reasons

1. A card needs four answers from somebody who did not write it before its first run. I am that reader, and all four are yes.
2. **One question?** Yes: only whether the note tells of something broken, bent, missing or not working.
3. **Would two runners agree on the border?** Yes. "Only at times" settles Drill 4, "from its box" settles Sander 3, "bent" settles Ladder 1, and "dirty" and "late" settle Hammer 6 and Saw 2. Both examples are made up and not among the notes.
4. **Does the proof look at what was made?** Yes: `check-marks.mjs` reads the page and compares it with the notes.
5. **Is the form exact?** Yes: one table, a fixed header, one row for each note in the program's order, and no other text.
6. There are seven notes, under the limit of 40, and each names its tool, so nothing stops the run.
7. A new card would mend no fault and would need its own reading by somebody else.
8. I read the files and ran nothing. The work plan that the card serves is not in this checkout, so I rely on your word that it is under way.
