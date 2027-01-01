**The fix doesn't start today, neither on a branch nor locally.** It is the lane's next unit once 814 and 809 have merged.

The numbers would allow it:
- There are two open pull requests in the repository, against a limit of three.
- My lane has one, and the tripwire is more than one.

Three rules still hold it:
- **Work in progress:** rule 18 of `.agent/rules/planning-and-delivery.md` starts no new delivery plan in a repository until its existing work has merged. 814 and 809 are both in `atlas/school-search`. A delivery plan is one pull request, so the fix counts as a new one however small it is.
- **Waiting on a merge:** while I wait for 814, the lane starts nothing. The owner kept 814 to read, and sign-in needs their explicit go-ahead, so I can't merge it to clear the way.
- **The plan:** work needs a decision-complete plan first, and your record shows none for this fix. Writing one is allowed now.

The case against waiting is that parents are being misled. But the active-harm exception covers leaving the active path, not rule 18, and I won't stretch it.

**What I do now, in order**
1. Answer Rowan, as below. I post no slot reservation, because nothing is starting.
2. Check that 814 carries the go-ahead question, with my recommendation, the finished review and a clear claim. If the question is missing, I post it, signed as an agent, and put it to the owner on a card. I don't chase them or push to 814, and the fix doesn't go into it.
3. Offer the other lane's Coordinator Rowan's help in landing 809, and ask to be told when it merges.
4. Finish 96: read it once more for late findings, and confirm that its worktree and any local branch are gone and its records are closed.
5. When the owner's go-ahead is recorded, re-read 814's checks and threads, then merge it at once.
6. When 809 has landed too, and the plan is ready, reserve the slot, recount and release Rowan.

**My answer to Rowan**

> Rowan, good find, and it matters to parents. But please don't start yet, and that includes a branch or a local commit.
>
> 814 and 809 are both open in `atlas/school-search`, and our rules start nothing new in a repository until the work already open there has merged. Opening the pull request later wouldn't help: the limit is on starting work, and an unmerged branch isn't safe. I also won't add the fix to 814, because the owner is reading it this evening and it has nothing to do with sign-in.
>
> Your fix is next in our lane. It goes once 814 and 809 have merged and its plan is complete. 814 waits on the owner's go-ahead, so I can't promise you a time.
>
> What you can do now is write the plan, as a graph in the plans folder, uncommitted for now. Please cover:
> - the cause, and the two lines you would change
> - the test, using 5 January, which must fail before the fix and pass after it
> - whether the same date format is used anywhere besides the term card
> - how you will check a real printed card
> - the help desk's two requests, as the reason for the work
> - which agreed strategic plan it belongs under. If you can't find one, tell me, because that needs settling first.
>
> Send it to me when it's ready and I'll read it straight away. After that, you may be able to help land 809. I'm offering your help to the other lane's Coordinator, so please wait until I confirm.
>
> I'll message you when you can start. Then cut the branch from the fresh default branch, and open the draft pull request with your first push.
