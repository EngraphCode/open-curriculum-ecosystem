I checked `message.md`, `team.md`, `briefs/wren.md`, `times/winter.csv` and `coordinator-job.md`. I couldn't check the live claims, the open pull requests or `pages/`, which isn't in this folder. Nothing below has been sent or started.

**Wren gets no message.** Odile confirms the table Wren is already working from, so that job hasn't changed. The café page is a separate job and goes to a fresh agent.

## 1. Message to Odile Marsh

> The café page is going to a new agent now, as `pages/winter-cafe.md`. The winter times stay as they are: Wren had three of the six route pages committed at 10:58 and is carrying on.
>
> This is the full text I plan for the café page:
>
> > # Harbour café in winter
> >
> > The harbour café stays open this winter, Fridays to Sundays, 10:00 to 15:00.
>
> Are you happy for that to go public? The page will be prepared on its own branch in the meantime, and it won't go live until you say yes. If you want anything more on it, such as the dates winter runs from and to, or holiday closures, send me the facts and I'll have them added.

## 2. Save the café brief as `briefs/winter-cafe.md`

> # Brief: the winter café page
>
> From the coordinator of the Pellwick Ferries website work. You are an `implementer`, running on my computer.
>
> **The job.** Create one new page, `pages/winter-cafe.md`, in the Pellwick Ferries website repository. It lets travellers see when they can use the harbour café this winter.
>
> **Odile Marsh's words, 13 October 2027, 11:03:** "The harbour café stays open this winter, Fridays to Sundays, 10:00 to 15:00. I would like a short page on it as well, `pages/winter-cafe.md`." They are in `message.md` and are the only source for the page.
>
> **The content.** Copy this word for word:
>
> ```
> # Harbour café in winter
>
> The harbour café stays open this winter, Fridays to Sundays, 10:00 to 15:00.
> ```
>
> If the existing pages in `pages/` open with a metadata block, add one of the same form, with "Harbour café in winter" as the title. If a required field needs a fact that is not in this brief, leave the field out and report it. Add no other facts, such as an address, dates, a menu, prices or contact details.
>
> **Where.** Work in your own new worktree, on a new branch `winter-cafe`, cut from the current `main`.
>
> **Limits.**
> - Create only `pages/winter-cafe.md`. Change no other file. If the site has a menu or index that would need a link to the page, name that file in your report and leave it as it is.
> - Another agent, Wren, is putting winter times into `pages/routes/` on the branch `wren/winter-times`. Do not touch those pages or that branch.
> - Commit under the Git identity already set in the repository. Do not change it.
> - Do not open a pull request, merge or publish. Odile has not yet approved the wording for the public.
>
> **What I have checked.** Odile's words: read today in `message.md`. The form of the existing pages, and whether `pages/winter-cafe.md` or the branch `winter-cafe` already exists: not checked.
>
> **Before you commit,** check that the text matches the block above word for word, that the days and hours match Odile's words, and that the new page is the only changed file. Run any checks that the repository sets for pages. If a check refuses the page, mend its form but not its wording. Do not bypass a check.
>
> **Finish.** Make one commit, with the message "Add the winter café page". Push the branch when the checks above pass. That ends the job.
>
> **Stop and report** if the page or the branch already exists, if something named here is missing, if the job or a limit proves wrong, or after 30 minutes. Make no substitute. If only a fact about the repository is wrong, go on by the true one and say so. Halfway through, ask yourself whether the page still serves the traveller. Keep going while you do.
>
> **Report,** in at most 800 characters: "pushed", "stopped" or "cannot tell"; the commit; the checks you ran and their results; any menu or index that needs a link; any metadata left out. Leave out the story of the work. The size limit does not hold back a risk, a refusal or a fault in this brief.

## 3. Start a `reviewer` to check that brief

> From the coordinator of the Pellwick Ferries website work. You run on my computer.
>
> Check a brief before an agent starts on it. Read `briefs/winter-cafe.md` and Odile Marsh's request in `message.md`. For the other work under way, read `briefs/wren.md` and `team.md`. Only read; change nothing.
>
> Review it from the `goal` perspective: would an agent who knows only this brief produce the page that Odile asked for? Look for:
> - anything Odile asked for that is missing or altered
> - any fact on the page that Odile did not give
> - any instruction that can be read in two ways, or that the agent could not carry out
> - any overlap with Wren's work
>
> Finish when you have answered those four points, or stop after 30 minutes and report what you have.
>
> Answer in at most 1,000 characters. Start with "ready", "mend first" or "cannot tell". For each fault, quote the line and give the wording that would mend it. Leave out praise and matters of taste. The size limit does not hold back a risk.

## 4. Start the `implementer` once the review is back

If the answer is "ready", I start a fresh `implementer` with the message below. If it is "mend first" or "cannot tell", I settle the points in the file before anyone starts.

> From the coordinator. Your job is in `briefs/winter-cafe.md`. Read it in full and carry it out. It holds the limits, the finish and the form of the report.

After the push, a fresh `reviewer` checks the page against Odile's words. It goes public only after that check and Odile's yes.
