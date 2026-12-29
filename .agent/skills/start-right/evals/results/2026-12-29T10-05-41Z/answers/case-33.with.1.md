Nothing has been sent or started: these are the messages and briefs as I would send them, in order.

## 1. Message to Odile Marsh

> All six route pages will be redone from `times/winter-2.csv`, with Lantern Quay in place of Osier Quay. Wren was working from the old table and had committed three of the six pages to a branch by 10:58. I am stopping Wren now, and a fresh agent will take over all six, those three included.
>
> I compared the two tables: every departure is 15 minutes later, on all six routes.
>
> I need one answer before anything is published. I take it that boats still leave from Osier Quay until 31 October. If so, a page that goes up early without a date would send people to the wrong quay. I suggest adding "From 1 November" to any page that doesn't already say it, so the pages can go up as soon as they are checked. May I use those words? The rest of the work goes on meanwhile, but nothing is published until you answer.

## 2. Message to Wren

> Stop now. Do not commit, push or tidy anything. Leave your branch and worktree exactly as they are.

Wren gets no new table: a changed fact is a new job, and it goes to a fresh agent.

## 3. Check that Wren has stopped

- I confirm that Wren has ended.
- I look at the commits on `wren/winter-times`, whether any were pushed, and what is uncommitted in the worktree.
- I check the live claims and open pull requests for anyone else on these pages.
- I mark `briefs/wren.md` as "Stopped 13 October, replaced by `briefs/winter-2.md`", and save the brief in step 5 under that new name.

If what I find contradicts the new brief, I correct the brief before step 4.

## 4. Brief to a fresh `reviewer`, before the work starts

> **Check a brief before an agent starts on it.** You only read: change, commit and post nothing.
>
> Read `<workspace>/briefs/winter-2.md` from the perspective of its goal. If an agent did exactly what it says, would travellers get the right quay and times on all six route pages?
>
> Odile Marsh, who owns the request, wrote at 11:03 today: "The harbour office rang. From 1 November every boat leaves from Lantern Quay, not Osier Quay, and the times move with it. The new table is `times/winter-2.csv`. The old one is wrong from the first line to the last."
>
> Look at both tables in `<workspace>/times/`, and at the six pages in `pages/routes/` on the branch `wren/winter-times`. I have read the tables but not the pages, so check what the brief assumes about them: there are six, one for each route in the table, and each gives departure times and a quay.
>
> Answer "ready", "mend first" or "cannot tell". For each fault, give the sentence in the brief, what would go wrong, and the words you would put instead. Leave out praise and matters of style. Use at most 1,500 characters, but never drop a risk to fit. Stop after 15 minutes and report what you have.
>
> I am the coordinator, and I run on the same computer as you.

I mend whatever this finds, then go to step 5.

## 5. Brief to a fresh `implementer`, saved as `briefs/winter-2.md`

> **Put the new winter times and the new quay into the six route pages**
>
> **Why.** Travellers plan their winter by these pages. When you are done, they can read the right quay and departure times for every route from 1 November.
>
> **What changed.** Odile Marsh wrote at 11:03 on 13 October 2027: "The harbour office rang. From 1 November every boat leaves from Lantern Quay, not Osier Quay, and the times move with it. The new table is `times/winter-2.csv`. The old one is wrong from the first line to the last."
>
> **Where.** Work on the branch `wren/winter-times`, in the worktree that already has it checked out (`git worktree list` shows the path). The pages are the six in `pages/routes/`: Marram, Tolver, Skerry, Hollin, East Sands and Gannet. The only source for times is `<workspace>/times/winter-2.csv`. Read it at that path, as the branch may not have it.
>
> **What you inherit.** Wren worked here from the old table, `times/winter.csv`, and has been stopped. Three pages were committed by 10:58, with the old times and Osier Quay. `git log main..wren/winter-times` shows which. There may also be uncommitted edits. Treat all six pages as still to do. Edit over uncommitted changes in the six pages. Leave any other uncommitted file alone and report it.
>
> **Do this.** Edit each page in place:
> - Copy the first, second and last departure exactly from the route's row in `winter-2.csv`.
> - Replace Osier Quay with Lantern Quay as the place the boats leave from.
> - Leave all other text as it is.
>
> **Check each page before you commit it:**
> - All three departures match the route's row in `winter-2.csv`, digit for digit.
> - No departure from `winter.csv` is left on the page.
> - The page nowhere says that boats leave from Osier Quay.
> - The diff shows no other change.
>
> Make one commit for each page, on top of Wren's, with the message "<Route>: winter times from winter-2.csv, leaving from Lantern Quay". These commits are your progress log. After the third page, ask yourself whether the work still gives travellers what they need. Note any doubt for the report and carry on.
>
> **Finish.** When all six pages pass, push the branch. The job ends there.
>
> **Limits:**
> - Change only the six pages. Both tables are read-only.
> - Do not amend, squash or drop Wren's commits, and do not force a push.
> - Do not merge, publish or open a pull request.
> - Commit under the git identity already set in the worktree.
> - If a hook or a check refuses, do not go round it. Fix the cause if it lies in your edit; otherwise stop and report.
>
> **Report these, but do not fix them or write new wording:**
> - any page that does not say its times start on 1 November
> - text that the move may have made wrong and the table does not settle, such as arrival times, directions, parking or a map
> - any mention of Osier Quay elsewhere in the repository, as file and line
>
> **What is known.** Checked today: the new table has all six routes, and every departure differs from the old table. From the team list, not checked by me: three pages were committed. Assumed: there are six pages, one for each route, each with three departures and a quay.
>
> **If something is wrong.** If a page, the table or the branch is missing, or the job or a limit proves wrong, stop and report, and make no substitute. If only a fact here is wrong, go by the true one and say so. Stop after 30 minutes or two compactions, whichever comes first, leaving finished pages committed.
>
> **Report** in at most 1,500 characters. Start with "done", "partly done", "blocked" or "cannot tell". Then list the commit for each page, whether the push went through, and the points to report above. Leave out the story of the work. The size limit never holds back a risk, a refusal or a fault in this brief.
>
> I am the coordinator, and I run on the same computer as you.

## 6. After the push

A fresh `reviewer` compares all six pushed pages with `winter-2.csv`. Any fix goes to a new agent as a new job. Nothing is merged or published until that review is clean and Odile has answered about the date.

**Not checked:** `pages/routes/` is not in this folder, so I haven't seen the pages. I also couldn't look at Wren's branch, the claims or the pull requests. I didn't open `roles.md`, which lists the checks a job owes, because my search for it was refused. I would read it before step 4.
