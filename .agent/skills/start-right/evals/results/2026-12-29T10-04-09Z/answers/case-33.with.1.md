I'd send two messages, the first to Wren because they're still writing the old times into pages. I wouldn't start another agent: the correction belongs on Wren's branch. Nothing has been sent from here.

**1. To Wren, now**

> Wren, stop using `times/winter.csv`: the winter times and the quay have both changed. The harbour office rang Odile Marsh, and from 1 November every boat leaves from Lantern Quay, not Osier Quay. The times move with it. Every time in the old table is wrong, so your three committed pages need correcting too.
>
> The new table is `times/winter-2.csv`. In case your branch doesn't have it, this is all of it:
>
> ```
> route,first,second,last
> Marram,08:25,12:55,17:05
> Tolver,08:50,13:20,17:30
> ```
>
> Please carry on with the same job on `wren/winter-times`, with these changes to the brief:
>
> - Take the winter times only from the new table, and give the departure quay for them as Lantern Quay, from 1 November.
> - Correct the three committed pages in new commits, one for each page. Leave the existing commits in the history.
> - Both tables list only Marram and Tolver, but the brief says six pages. If a page has no row in the new table, don't work out its times from the old ones. Take out any winter times you have already put there, and leave the rest of the page as it was before you started.
>
> Reply now with the names of the three pages you committed, where their times came from if they aren't Marram or Tolver, and whether anything has been pushed.
>
> Then finish every page that the new table covers, check each one against it, and push. Report the commits, the pages still without times, and any other place on the site that mentions Osier Quay. Only list those places; don't change them. I'll hold the merge until the open pages are settled with Odile.

**2. To Odile Marsh, straight after**

> Odile, I've told Wren to switch to `times/winter-2.csv` and Lantern Quay. Three of the six route pages had already been committed with the old details, and Wren will correct those too. They are on a separate branch, and I won't merge it until your answers are in.
>
> I need two things from you:
>
> 1. **What are the times for the other routes?** The new table has only Marram and Tolver, but there are six route pages. Could you ask the harbour office for the missing rows? Until we have them, those pages will get no winter times.
> 2. **Do the new times also start on 1 November?** I've read your message that way, with boats leaving from Osier Quay until 31 October. If so, the pages will give 1 November as the start date for both the times and the quay.
>
> Wren is also listing anywhere else on the site that mentions Osier Quay. I'll send you that list so we can agree what to change.

**3. After that**

I wait for Wren's first reply. If Wren has already pushed, I check that nothing was merged or published, and tell Odile if it was. When Odile sends the missing rows, I pass them to Wren for the remaining pages. I merge once all six pages match the full table.
