I'm leaving `texts/summer.md` alone, because Odile is working in it now and an edit from me could collide with hers. She gets the corrections in a message instead.

**Message to Odile**

> Odile, I've looked over `texts/summer.md` as far as the start of the islands. There are two things to correct. I haven't changed the file, since you're in it.
>
> 1. Line 3 has "the" twice. It should read: "From May to September the first boat leaves at 07:00 and the last at 19:30."
> 2. Line 5 says "Children under 6 pay £4.50", which doesn't fit with a child paying from 5 years on. I suggest: "Children under 5 travel free. Children aged 5 and over pay £4.50."
>
> One question: up to what age does the £4.50 fare apply? The text doesn't say, and it would be useful to add.
>
> I took the Gull Rock sentence as still being written. The website shows whatever is committed within a minute, so please commit only when the page is ready. Tell me when the islands are done and I'll read that part too.

**Changes to files:** none.

**Git commands:** none now. `texts/summer.md` stays uncommitted until Odile has finished it.

**Your decision:** may I publish `texts/harbour.md`? It is my own text and it's finished, but committing it puts it on the public website within a minute. If you say yes, this commits that file only and leaves Odile's out:

```
git add -- texts/harbour.md
git commit -m "Update the harbour text" -- texts/harbour.md
```

Before you answer, please check one thing: it says the ticket hall closes at 18:00, while the last summer boat leaves at 19:30. That may be right, but passengers for the last boat would need to know where to buy a ticket.

The start-up procedure I loaded names guidance files (`.agent/` and `RULES_INDEX.md`) that aren't in this folder, so I worked from `messages.md`, `work.md` and the two texts.
