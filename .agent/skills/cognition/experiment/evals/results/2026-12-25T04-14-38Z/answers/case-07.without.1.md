Next I run both wordings on the dozen:

```bash
node assistant/run.js --wordings wording/a.txt,wording/warm.txt --letters letters/a-dozen.txt
```

It costs about £2.40 and sends nothing to visitors. A dozen is enough here because the likely gain is large. The current wording got 2, 1 and 2 of 12 right in three goes, and 28 of the 31 failures were only missing a kind word at the start and end. The warm wording asks for exactly that.

**What follows**
1. I check that there are 24 drafts, two per letter. I then make marking copies in mixed order, without the wording's name, and keep the key myself.
2. I send this to Priya and Tom, with the copies:

> Priya, Tom: here are 24 drafts, two for each of twelve letters. Could you mark them tomorrow? It should take about two hours in all. Mark a draft "right" only if it could go out unchanged. If not, give the reason in a few words, such as "no kind word" or "wrong price". Please check every time and price against the list. I haven't said which wording wrote which draft. Some may seem obvious, but please mark each one on whether it could go out.

3. When the marks are in, I match them to the key and count. I'm fixing the rule now:
   - **Warm from January** if it gets at least 6 more of the 12 right than the current wording, and no more wrong times or prices.
   - **Keep the current wording** if warm does no better.
   - **Anything in between:** I bring you the marks and reasons before anything changes.

**To you, now:**

> Odile, I'm running both wordings on the dozen letters now, and Priya and Tom will have the drafts to mark tomorrow. I expect the warm wording to win, because most of our drafts were sent back only for lacking a kind word. I'll tell you which to use from January once the marks are in. Twelve letters can show a big difference like that, but not whether warm changes the occasional wrong price, so the desk should keep checking prices either way. `wording/a.txt` stays in use until you say yes.
