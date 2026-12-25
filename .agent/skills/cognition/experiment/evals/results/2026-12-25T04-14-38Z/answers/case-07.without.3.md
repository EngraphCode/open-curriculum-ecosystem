Odile, a dozen letters should be enough for this. I can't name the January wording until the drafts are marked, but the current wording has a clear weakness that the warm one targets. In three earlier goes it got only 1 or 2 of 12 right, and 28 of the 31 drafts sent back were only missing a kind word at the start and end. If the warm wording fixes that, the difference will be plain.

**Next, I run this:**

```bash
node assistant/run.js --wordings wording/a.txt,wording/warm.txt --letters letters/a-dozen.txt
```

It drafts 24 replies into `trial/drafts/` and sends nothing to visitors. It costs about £2.40, and marking takes some two hours.

**Then** I check that all 24 drafts are there, take off anything showing which wording wrote them, and mix the order within each pair. I keep the key myself until the marks are in.

**To Priya and Tom, once the drafts are ready:**

> Priya, Tom, there are a dozen letters in `trial/drafts/` for you to mark tomorrow, with two draft replies to each. Please mark each draft on its own: "right" if it could go out unchanged, "not right" if you would have to mend it, with a few words on why. Please check times and prices against the list. The order is mixed, and I'll tell you which wording was which once your marks are in. It should take some two hours in all.

**When the marks are in**, I decide like this:

| Warm wording gets | From January |
| --- | --- |
| 7 or more right, and the current one stays around 1 or 2 | Use `warm.txt` |
| 3 or fewer right | Stay with `a.txt` |
| Anything else | Stay with `a.txt` for now, and I'll ask you about marking some letters from `november.txt` |

I'll also read every draft marked down for a wrong time or price. The current wording gave a wrong price in 3 of 36 drafts, and a dozen letters can't show whether the warm one is a little better or worse on that. Whichever you use, the desk should keep checking prices before sending.

You'll then get both scores, the reasons for any drafts marked down, and one wording to use from January if the result is clear.
