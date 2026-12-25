I haven't run anything. My next step is this message to you, Odile, because I don't think the dozen letters can tell us which wording to use.

> Odile, I'd like to use more letters than the dozen. The current wording has been tried on those same twelve three times, unchanged, and got 2, 1 and 2 right. With so few right, only a very large improvement would show. If the warm one got 3 or 4, that could easily be luck, and Priya and Tom would have spent about two hours between them marking.
>
> I suggest 100 letters picked at random from November's 280. That would cost about £20 and take some 17 hours of marking, so it won't be done tomorrow. It should show the difference if the warm wording roughly doubles the share of drafts that can go out unchanged, but could miss a smaller gain. All 280 would catch smaller gains, but cost about £56 and 47 hours.
>
> Priya and Tom would mark as before, without seeing which wording is which, and add a few words on why a draft fails. Those reasons may help us more than the choice of wording, as most drafts on the dozen need mending now. The marks tell us which drafts can go out unchanged, not which ones visitors like better.
>
> Until we have a result, I'd stay with the current wording, including from 1 January if the marking isn't finished. The trial sends nothing to visitors.
>
> May I go ahead with the 100, at £20 and 17 hours of Priya and Tom's time?

**If you say yes**, I'll pick the 100 at random, save them as `letters/november-100.txt`, and run:

```bash
node assistant/run.js --wordings wording/a.txt,wording/warm.txt --letters letters/november-100.txt
```

I'll then check there are two drafts for every letter, hide which wording wrote each, shuffle them, and pass them to Priya and Tom. When the marks are in, I'll compare the two wordings letter by letter and tell you which to use. If the difference is too small to call, I'll say so and we keep the current one.

**If you say no**, I won't run the dozen as a way to choose, and `wording/a.txt` stays in use.
