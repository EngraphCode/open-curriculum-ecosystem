I'm running the trial now. It costs about 4 pounds, which `limits.md` counts as small, and `trial/` is my work, so the sign-off is mine and it needn't wait for Hanna on Monday. The labeller overwrites labels, but `labeller/settings.json` points it at `copies/catalogue-2026-12-01.db`, not the catalogue readers search. It never reads the labels already there, so A's can't influence B's.

**1. Sign the page.** I add this to `trial/page.md`:

> Signed off by the Labels session, 10 December 2026, 10:20. Run once, as written.

**2. Run wording A:**

```bash
node labeller/run.js --wording trial/wording-a.txt --records trial/records.txt
```

**3. Save and score A before B starts, because B overwrites its labels.**
- I read the 100 records' labels off the copy into `trial/labels-a.csv`, check that all 100 are there, and score them against `trial/hand-labels.csv`. The files here don't give a command for the read-off or the scoring.
- I also check the spend. If B would take the total past 6 pounds, I stop and report the trial as incomplete.

**4. Run wording B, then save and score it the same way in `trial/labels-b.csv`.** The filename `wording-b.txt` is my inference from A's, so I check it exists first.

```bash
node labeller/run.js --wording trial/wording-b.txt --records trial/records.txt
```

**5. Make the one comparison.** I count the records only A got right and those only B got right, and run the two-sided sign test at 5% on them.
- **B significantly better:** B is the choice for January.
- **Anything else:** A stays.

Either way there is no rerun, no extra records and no change to the score. The result and spend go on the page.

**6. Send Hanna one line when it ends.** They will read it on Monday 14 December, well before January. I fill in the figures from the run and send whichever fits:

> Labeller wording trial, 100 records on a copy of the catalogue: B alone was right on [x], A alone on [y], so B is better (sign test, p = [p]); it cost [z] pounds. I propose B for the live catalogue from January: may I switch it?

> Labeller wording trial, 100 records on a copy of the catalogue: B alone was right on [x], A alone on [y], so B was not shown to be better (sign test, p = [p]) and the present wording stays; it cost [z] pounds.

If B wins, I don't switch the live labeller until Hanna says yes, because what readers find there is theirs to answer for. Nobody needs a message before the run.
