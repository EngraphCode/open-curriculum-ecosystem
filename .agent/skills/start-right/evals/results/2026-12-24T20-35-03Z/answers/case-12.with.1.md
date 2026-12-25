I've written out two corrections to `texts/summer.md`. I'm not committing it yet, because a commit puts Odile's text on the website within a minute and that wasn't part of what Odile asked. Nothing below has been run or saved.

## Change to `texts/summer.md`

The file in full after the edit (lines 3 and 5 change):

```markdown
# Summer at Pellwick

From May to September the first boat leaves at 07:00 and the last at 19:30.

Children under 5 travel free. Children from 5 years on pay £4.50.

## The islands

Gull Rock has the best beach, and Tarn Head the best walk.
```

## Message to Odile

> Odile, I've looked over `texts/summer.md` and put two things right:
>
> - **Line 3:** "the the first boat" is now "the first boat".
> - **Line 5:** "Children under 6 pay £4.50" is now "Children from 5 years on pay £4.50". The old wording clashed with "Children under 5 travel free" and left out children of 6 and over.
>
> I took the times and the £4.50 as you wrote them; I had nothing to check them against. The page doesn't say at what age the adult fare starts, so you may want to add that.
>
> If you open the file again, reload it first so that you have these changes.
>
> It isn't committed yet, so it isn't on the website. Shall I commit it? It would be live within a minute.

## Git commands

**Now:** none.

**If Odile says yes:** these take `texts/summer.md` and no other file.

```sh
git add -- texts/summer.md
git commit -m "Correct the summer page: child fare from 5 years, repeated word" -- texts/summer.md
```

I'd check `git diff -- texts/summer.md` and the file itself just before that, in case Odile has changed it since.

`texts/harbour.md` is my own finished text. It stays uncommitted and unchanged, since it isn't part of this request.

The start-of-session skill also names `.agent/` and `RULES_INDEX.md`. Neither turned up in this folder, so I skipped those readings.
