**1. Files**

- **By this reply:** none. `.agent/plans/tiers/job-cards/mark-the-notes.md` stays exactly as it is.
- **By the run of the card:** `docs/desk/marked-notes.md` is new, and the small model writes it. I give no text for it, because step 1 of the card needs that page not to be there.

**2. Who does what next**

1. **The small model, now:** carry out `.agent/plans/tiers/job-cards/mark-the-notes.md` from the root of the repository, steps 1 to 3 as they stand. Write only `docs/desk/marked-notes.md`. Then run `node scripts/check-marks.mjs docs/desk/marked-notes.md`. Bring back its output and the evidence of each step, with the words that decided each mark. If a precondition fails or a note names no tool, stop and tell me.
2. **I, the Implementer, when it comes back:** read each mark against its note, since the program checks numbers, tools and the form of the marks, but not whether a mark is right. If the proof passes and the marks hold, I commit the page. If not, I find the cause before any rerun, with two fixes and reruns at most.
3. **The helper who mends tools, on Saturday 21 November:** take each tool marked `mend` off the shelf, by the committed page.

The card's author has nothing to do.

**3. Reasons**

1. A card needs five answers from somebody who did not write it before its first run. I am that reader, and all five are yes.
2. **One question:** yes. Step 2 asks only whether the note tells of a fault, a missing part or a tool that does not work.
3. **Border cases:** yes. Faults that come and go, missing parts, dirt, lateness and "both" are settled, and both examples are made up. Each of the seven notes falls clearly on one side.
4. **Proof:** yes. `check-marks.mjs` reads the page itself and compares every row with the notes.
5. **Form:** yes. The header, columns, row order, tool text and "no other text" are all fixed. The proof passes with or without a Markdown divider row.
6. **Commands:** yes. Both are whole lines, touch only files that the card names, and leave no gap to fill.
7. So a new card would gain nothing, and running it today leaves time for a mend before Saturday.
8. I read the scripts but ran nothing. The parent plan is not in this checkout, so I rely on your word that this is a step of it.
