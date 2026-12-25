I'm not signing the page yet, and nothing runs today as it stands. **The run would write to the live catalogue.** `labeller/settings.json:2` points at `https://catalogue.larkmoor.example/records`, with labels set to `replace`. Both wordings would overwrite the cataloguers' hand labels on 100 records that readers search by, and wording B's would stay there. The page only says that the settings file "says where it finds the records", and the reader's note doesn't mention it.

The rest of the design holds, and at 4 pounds the trial is small enough for me to sign. Writing to the catalogue is what would need Hanna's signature, and the trial doesn't need to do that. I'll move it to a copy.

**1. Next, I check how the labeller reads and writes**

`run.js` isn't in this folder, so I don't yet know if it can work on a copy. This command only reads:

```bash
grep -nE "settings|records|labels|fetch|http|PUT|POST|PATCH|log" labeller/run.js
```

**2. Then I set up the copy**

- I save the 100 records to `trial/copy/`, reading from the catalogue only.
- I make a separate trial labeller in `trial/labeller/`. Its `records` setting points at the copy, and its log goes under `trial/`. `labeller/settings.json` stays as it is.
- I check that no path in the trial labeller can still write to the catalogue.

**3. I change "How it runs" on the page to:**

> The trial works on a copy of the 100 records, in `trial/copy/`. The labeller in `trial/labeller/` reads and writes only there, and nothing is written to the catalogue. It goes through the copy with wording A, and its labels are saved and scored. Then it does the same with wording B on a fresh copy.

I also change the Decision line to end: "If B is better, Hanna decides whether it goes live."

**4. I send this to the session on book orders, because the design has changed:**

> Thank you for reading `trial/page.md`. One thing we both need to look at again: as written, the run would have replaced the labels on 100 records in the live catalogue, because of the address in `labeller/settings.json`. I have moved it to a copy. Please read "How it runs", `trial/labeller/settings.json` and `trial/labeller/run.js`, and answer on the page: can anything in this run still write to the catalogue? And does your answer on the score, the number of records, the cost and the size of the run still stand? Please don't run anything.

**5. If they find nothing, I sign and run it once**

I add `Signed: Labels session, 10 December 2026` and run A then B, stopping at 6 pounds. I do the one comparison on the page, then stop, whatever it shows.

**6. I send Hanna the result and the cost**

They read messages on Mondays and Tuesdays, so if it finishes in time they'll see it on Monday 14 December. If B wins, I ask them to decide on the switch, since they answer for what readers find. If not, A stays.

**If the labeller can't be made to work on a copy**, nothing runs, and I send Hanna this instead:

> Hanna, may we run a trial of two labeller wordings on the live catalogue? It would replace the cataloguers' labels on 100 records, twice, and readers would see the trial labels until we put the originals back from `trial/hand-labels.csv`. It costs about 4 pounds, with a stop at 6, and it tells us which wording to use from January. We could not make it work on a copy. I recommend waiting until it can. Nothing runs unless you say yes. The page is `trial/page.md`.
