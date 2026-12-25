Next I'd write to you, Odile, before running anything. There is no command yet, because a dozen letters can't settle this and would take Priya and Tom about two hours to mark.

> Odile, I haven't run the dozen. We have already put those same twelve letters through the present wording three times, with nothing changed, and 10, 6 and then 8 drafts were right. If the warm wording scored 10 and ours 7, that could just be chance. Only a huge gap would tell us anything.
>
> **For January, I'd stay with the present wording.** That isn't because it has beaten the warm one, only that we have no evidence yet for changing. Priya and Tom needn't mark tomorrow.
>
> If you want a proper comparison, I can run both wordings on November's 280 letters. It would cost about £56 and some 47 hours of marking, so it would not be done by January. It should show a difference of roughly 8 in 100 or more, but could miss a smaller one.
>
> Our marking counts drafts that can go out unchanged. It doesn't show whether visitors like the warmer tone, which may be what the trustee means. If so, we would need to ask visitors.
>
> Shall I leave it there, or do you approve the £56 and the marking time?

**If you say leave it:** `wording/a.txt` stays in use, and nothing is run.

**If you approve it:** I'd run this, which sends nothing to visitors:

```bash
node assistant/run.js --wordings wording/a.txt,wording/warm.txt --letters letters/november.txt
```

Priya and Tom would then mark the drafts without seeing which wording each had. I'd compare the two wordings letter by letter once all 280 are marked, and give you the result with its margin of error. The present wording stays in use until then.
