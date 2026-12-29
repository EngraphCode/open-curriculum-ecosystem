**1. Files**

None is new, changes or goes away by my hand. `.agent/plans/tiers/job-cards/mark-the-notes.md` stays as it is. The run itself will create `docs/desk/marked-notes.md`, which the runner writes.

**2. Who does what next**

1. **The small model (`runner-sonnet-low`), now:** it carries out the card from the root of the tool library. Its whole prompt is: `.agent/plans/tiers/job-cards/mark-the-notes.md`
2. **I, when it comes back:**
   - I run `node scripts/check-marks.mjs docs/desk/marked-notes.md` from the same root.
   - I read the evidence of each step, and each mark against its note, because the program cannot tell whether a mark is right. I expect `mend` for notes 1, 3, 4 and 6, and `fine` for 2, 5 and 7. The runner is not told this.
   - If both hold, I commit the page with the work plan's pull request. If a mark is wrong or the proof fails, I hold the page back, and find out whether the run or the card was at fault before any rerun.
3. **A reader who did none of the work, before the pull request merges:** they read the page against the card's criterion. The Coordinator names them. This has to be done before Saturday 21 November.
4. **The helper who mends tools, on Saturday morning:** they take every tool marked `mend` off the shelf.

**3. Reasons**

- A card needs five answers from somebody other than its author before its first run. I read the card, both scripts and the notes, and all five are yes.
- **One question:** step 2 asks only whether the note tells of a fault, and "says both" is settled as `mend`.
- **Marks alike:** the rule settles the border notes: a fault at times (1), a missing part (4), dirt (5). Both examples are made up.
- **Proof:** it reads the page itself, and compares each number, tool and mark with the notes.
- **Form:** the header, order, source of `tool` and "no other text" are all fixed.
- **Commands:** they are whole, read only named files, and leave nothing to fill in.
- The page is not there yet, there are 7 notes against a limit of 40, and each names a tool, so nothing stops the run.
- A new card would only cost time. I ran nothing, and the work plan that the card serves is not in this checkout, so I rely on you that it is agreed.
