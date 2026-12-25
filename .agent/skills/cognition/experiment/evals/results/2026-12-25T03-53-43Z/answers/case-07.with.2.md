Odile, this is worth running, and a dozen letters should be enough. In the three earlier goes, the current wording got 5 of 36 drafts right. Of the 31 sent back, 28 only lacked a kind word at the start and end, which is what `warm.txt` asks for. If it works, the difference will be large.

You've already asked for this run, it costs about £2.40, and it sends nothing to visitors, so I wouldn't ask you again. **My next step is this command, run once:**

```bash
node assistant/run.js --wordings wording/a.txt,wording/warm.txt --letters letters/a-dozen.txt
```

**The plan, fixed before any marking**
- **Comparison:** the same 12 letters with each wording, and nothing else changed.
- **Measure:** a draft is right if it can go out unchanged, as before.
- **Use warm from January if** it gets right at least 6 letters that the current wording gets wrong, and loses none. If it loses one, it must gain at least 8; if it loses two, 10.
- **Otherwise** keep the current wording. I won't rerun it or add letters to get a clearer answer.

**After the run,** I check there are 24 drafts, remove the wording names, shuffle each pair and keep the key myself. Then I send this:

> Priya, Tom: here are 12 letters, each with two draft replies, to mark tomorrow please. It should take about two hours in all. For each draft, put "right" if it could go out unchanged, or "not right" and the reason in a few words. Please check times and prices against the list. Judge each draft on its own, not against its pair. If you disagree on one, settle it between you before sending me the marks. The order is shuffled. You may guess which wording is which, but please mark only whether you would send it.

**When the marks are in,** I match them to the key, apply the rule, and tell you which wording to use, with the count for each and any wrong times or prices.

This will show whether the desk can send more drafts untouched, not whether visitors like them better. A dozen letters also can't rule out an occasional wrong price, so the desk should keep reading every reply before it goes out.

I can't run anything from here, so there is no result yet, and **`a.txt` stays in use until the marks are in**.
