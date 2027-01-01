**Rowan's fix doesn't start now, not even on a local branch.** Nothing below has been done yet, as I can't run anything from here.

- **My lane is over its limit.** It has two pull requests open, 814 and 96, and drafts count. With more than one open, a Coordinator starts nothing and clears first. The team-wide limits aren't the obstacle.
- **Merging 96 wouldn't be enough.** A new piece of work, which is its own pull request, can't start in a repository until the work already open there has merged. In `atlas/school-search` that means both 814 and 809.
- **The fix needs a plan first.** Planning is allowed now.

## What I do now, in order

1. **Answer Rowan** (below), giving them the changelog entry for 96 and then the plan for the date fix.
2. **Finish 96.** I read its whole state and check that the review asked for at 15:20 really registered and is running. If it didn't register, I ask once more. Rowan's entry goes onto the branch, and I make sure the review covers it. Once every finding is answered and the checks are green, I do my own reading, mark it ready and merge it. That doesn't need the owner.
3. **Keep 814 ready, but don't merge it.** The owner has kept it to read, and a sign-in change needs their explicit go-ahead. I check that the pull request shows the question, my recommendation and why it is held. Nothing is pushed to it, so the date fix doesn't go in there. Once the go-ahead is recorded, I check its state again and merge.
4. **Ask the other lane's Coordinator about 809:** what it still needs, and to tell me when it merges.
5. **Start the date fix once 814 and 809 have merged.** I check first that the plan is complete and sits under a strategic plan the owner has agreed, and that my lane has no more than one pull request open. Then I reserve a slot and recount. As a fix, it goes ahead of any new feature.

## My answer to Rowan

> Rowan, not yet: please don't start the date fix, and don't make a local branch for it either. It's a real fault and you've done well to find the cause, so it is next in line for our lane.
>
> Our lane has two pull requests open, 814 and 96, and with more than one open we start nothing new. Opening yours later wouldn't help, because the limit is on starting the work. Also, new work can't start in `atlas/school-search` until what is open there has merged, which means both 814 and the other lane's 809. The owner is reading 814 this evening, so the earliest is after that, and it also depends on 809. I can't promise you a time.
>
> Two things you can do now, in this order:
>
> 1. **Write the changelog entry for 96**, Scottish bank holidays, in `atlas/term-calendar`. Please work on its existing branch, change nothing else, and tell me when it's pushed. It is the last piece of writing 96 needs, and the review is still to come. If findings come in, I may ask you to help with them.
> 2. **Then write the plan for the date fix**, without touching the code. Put in the cause, the two lines and the file they are in, what the test will show (5 January printed day first, and failing before the change), and how we'll check a printed card. Add the two help desk requests as the reason. Look too for any other place that prints dates the same way, and tell me what you find. Send it to me and I'll check that it fits a plan the owner has agreed.
>
> I'm finishing 96 and following 814 and 809. When those two have merged and the plan is settled, I'll count again, reserve the slot and send you a clear "start". Please wait for that message, even if you see them merge. Then push your first commit with its draft pull request straight away.
>
> If you learn that the wrong dates are doing more harm than confusing people, such as families missing the start of term, tell me at once and I'll take it to the owner.
