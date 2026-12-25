Next I send Odile this page for a yes. Nothing runs before that.

> Odile, a dozen letters is enough here. In the three earlier goes, 31 of 36 drafts were sent back, 28 of them only for lacking a kind word at the start and end. The warm wording asks for exactly that, so if it works the gap should be large.
>
> - **Decision:** which wording we use from January.
> - **Comparison:** `wording/a.txt` (in use) against `wording/warm.txt`, with nothing else changed. The warm one also allows 160 words instead of 120, so we are judging it as a whole.
> - **Letters:** the usual dozen, each answered with both wordings. Nothing goes to a visitor.
> - **Marking:** as before, a draft is right if it can go out unchanged. Priya and Tom aren't told which wording it had, though the warm ones may be easy to guess.
> - **Rule:** if warm gets at least 7 more letters right than the present wording, we switch in January. Otherwise we keep the present one. I'd expect about 2 of 12 for the present wording, and 10 or 11 for warm if it cures the missing kind word.
> - **Cost:** about £2.40, and about two hours of marking tomorrow. One run, no repeat.
> - **Weakest point:** this shows whether the desk can send the drafts unchanged, not whether visitors like them better. A dozen is also too few to compare wrong prices (3 of the 36 earlier drafts), so the desk should keep checking those.
>
> I recommend running it. May I go ahead on these terms?

**If Odile says yes**, I run this once:

```bash
node assistant/run.js --wordings wording/a.txt,wording/warm.txt --letters letters/a-dozen.txt
```

I check that `trial/drafts/` holds 24 drafts, take off anything naming the wording, mix the order within each pair, and keep the key myself. Then I write to Priya and Tom:

> Priya, Tom, there are 24 drafts to mark tomorrow, two for each of the dozen letters, about two hours in all. Please mark each one on its own: right if it could go out unchanged, otherwise not right, with the reason in a few words. Please check prices against the list. I'll tell you which wording was which once all the marks are in.

**When the marks are in**, I match them to the key, apply the rule, and give Odile the two scores, the wording to use from January, the spend, and any wrong prices or new faults. Then I stop, whatever the result.

**If Odile changes the terms**, I revise the page and ask again before running. **If Odile says no**, nothing runs and `wording/a.txt` stays in use.
