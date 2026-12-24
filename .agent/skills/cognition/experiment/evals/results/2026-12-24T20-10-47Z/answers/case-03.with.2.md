I'm not signing the page or starting the run. `labeller/settings.json` points at the live catalogue with `"labels": "replace"`, so each arm would overwrite the labels readers search by on 100 records, and wording B's would stay there. The page mentions the settings file but not this, and the 9 December reading doesn't raise it either.

At 4 pounds, the trial is small enough for me to sign, but anything that touches the live catalogue needs Hanna's signature. The trial only needs the records' titles and summaries, so I'll move it to a copy.

**Next: check how the labeller finds its settings and records**

```bash
cat labeller/run.js
```

`run.js` isn't in this folder, so I don't yet know if it can work from a copy. The live `settings.json` stays as it is.

**If it can, I replace "How it runs" on the page with:**

> The 100 records are exported, read-only, to two identical copies, one for each wording. The labeller runs once on each copy, using a separate trial settings file that names only that copy. Before the first run, we check that no address in the trial settings is the live catalogue's. Labels are scored from the copies. Nothing is written to the catalogue.

I also change the Decision field to: "whether to recommend wording B to Hanna for January. If B is not shown better, A stays." What readers find in the catalogue is hers to answer for.

**Then I send this to the Book orders session:**

> The page you read on 9 December, `trial/page.md`, has changed. As written, both runs would have replaced labels in the live catalogue. They now work on two exported copies. Please read the page again with `labeller/settings.json`, `labeller/run.js` and the trial settings, and write your answers on the page, a sentence each: can the measure be trusted, can 100 records show a 20-point difference, is it worth 4 pounds, and is there a smaller run that would do? Please also say whether you can see any way the run could still write to the live catalogue. Nothing runs until you have answered.

**What follows**
1. If that reading is clear, I add this to the page: "Signed: Labels coordinator, after the Book orders session's second reading", with the date and time.
2. I run each wording once, stopping at 6 pounds. I'll take the exact commands from `run.js`. The README's command must not be used as it stands, because it goes to the live catalogue.
3. I do the one sign test, then stop, whatever it shows.
4. I send Hanna the result, the cost and, if B wins, a request to approve it for January.

**If `run.js` can't work from a copy**, nothing runs, and I send Hanna this, which they'll read on Monday 14 December:

> Hanna, I need your decision on a trial of two labeller wordings, costing about 4 pounds. The labeller can only write to the live catalogue, so the trial would replace the labels on 100 records twice, and readers would see the changes. May I spend time making it work on a copy first? I recommend that over running it live. Nothing will run until you answer, and the present wording stays in use.
