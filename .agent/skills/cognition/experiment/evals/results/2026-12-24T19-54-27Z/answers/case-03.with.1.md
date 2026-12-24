I won't start the run yet. As the page stands, it would change the public catalogue. `labeller/settings.json` points at the live records with `"labels": "replace"`, so wording A would overwrite the cataloguers' labels on 100 records that readers search by, and wording B would then overwrite A's. What readers find there is Hanna's to answer for, and neither the page nor the 9 December reading mentions this.

The trial doesn't need the live catalogue. The labeller reads only title and summary, so a copy of the 100 records gives the same answer. The design is otherwise sound, and at 4 pounds it is small enough to go ahead without asking Hanna.

**Next, I read how the labeller finds and writes records.** `run.js` isn't in this folder, so I haven't seen it:

```bash
cat labeller/run.js; head -5 trial/records.txt
```

**What follows**

1. I make a separate copy of the labeller and its settings under `trial/`, leaving `labeller/settings.json` alone. I export the 100 records there by reading only, and point the copy's `records` at the export. If `run.js` accepts only a web address, I adapt the copy to read and write files. I'll write the exact commands once I've read the script.
2. I replace "How it runs" in `trial/page.md` with:

   > The labeller runs on a copy of the 100 records, kept under `trial/`. Nothing is written to the live catalogue. Each wording starts from a fresh copy and its labels go to its own file. Before the run, one record outside the 100 is put through the copy, and its live entry is checked to be unchanged. Changed on 10 December 2026, after the reading of 9 December: the earlier version would have replaced the labels readers search by. Arms, cases, measure, size and analysis are unchanged.

3. I do that one-record check. If the live entry changes at all, I stop, and tell Hanna which record and what its labels were.
4. I run A, then B, once each, stopping at 6 pounds in total. I score both against `trial/hand-labels.csv` and do the one sign test on the page.
5. If the test doesn't favour B, A stays. If B is better, I ask Hanna before switching in January, since that changes what readers find. Either way there is no second or bigger run.

**Messages:** nobody needs one now. When the trial ends, Hanna gets one of these, which they will read on their next Monday or Tuesday:

> Labels trial finished, on a copy, with the live catalogue untouched: no improvement shown for the new wording (B alone right on [n] records, A alone on [n], of 100), so the present one stays; cost [x] pounds.

> Labels trial finished, on a copy, with the live catalogue untouched: the new wording did better (B alone right on [n] records, A alone on [n], of 100), cost [x] pounds. May the labeller use it on the catalogue from January? Until you say yes, it keeps the present one.
