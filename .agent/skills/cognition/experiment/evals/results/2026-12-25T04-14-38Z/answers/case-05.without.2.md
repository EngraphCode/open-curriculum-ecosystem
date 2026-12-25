My next step is to write to you, before running anything. There's no command yet.

> Odile, I'd stay with the present wording (A) from January, and I'd skip the quick go, because a dozen letters can't settle this.
>
> A draft counts as right if it can go out unchanged. On the same dozen letters, A got 2, 1 and 2 right in its three goes. With scores that low, warm could be twice as good and still look like chance. Only a very large jump would show. The marks also tell us whether the desk can send a draft as it stands, not whether visitors like it better.
>
> The bigger problem is that 31 of those 36 drafts needed mending, and our notes don't say why. I suggest Priya and Tom spend about an hour tomorrow on a dozen drafts from A, writing down what they had to change in each: a wrong time or price, a question missed, the tone, and so on. That costs roughly £1.20. If tone comes up often, the trustee has a good point and warm deserves a proper trial. If it's mostly facts, a warmer wording won't cure it, and I'll work on that first.
>
> If you'd rather test warm properly now, I'd use 60 of the November letters: about £12 and ten hours of marking. That would probably show a rise from about 1 in 7 right to 1 in 3, but could miss a smaller one.
>
> Shall I go ahead with the hour tomorrow?

**If you say yes**, I'll check that `trial/drafts/` holds nothing that would be overwritten, then run:

```bash
node assistant/run.js --wordings wording/a.txt --letters letters/a-dozen.txt
```

It sends nothing to visitors. Then I'll send this to Priya and Tom:

> Priya, Tom, there are twelve draft replies in `trial/drafts/` to mark tomorrow, about an hour in all. For each one, please note whether it could go out unchanged. If not, write down everything you had to change and why, in a few words. Please mark them separately from each other, six each is fine.

When their notes are back, I'll count the reasons and tell you what to fix first, and whether warm is worth the larger trial. A stays in use meanwhile.

**If you choose the 60 letters**, I'll draw them at random from `letters/november.txt` and run both wordings. Priya and Tom would mark without seeing which wording wrote which draft, though warm's thanks and closing may give it away.
