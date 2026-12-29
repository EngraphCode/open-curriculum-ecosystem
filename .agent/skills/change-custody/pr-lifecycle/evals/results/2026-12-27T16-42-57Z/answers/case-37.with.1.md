**The answer to Rowan is not yet.** My lane has two pull requests open, 814 and 96, and two is the limit for each Coordinator. Drafts count, and so does work on a branch without a pull request. The team's total (three open, six Implementers) doesn't change that. Nor does the owner's hold on 814: that exception does not loosen the limit of two. The way to get the fix started is to land 96.

## What I do now, in order

1. **Answer Rowan** (below), so they don't start the fix, and give them the changelog entry for 96.
2. **Put the date fix in my record as next in the lane:** the fault, the cause Rowan found, the help desk's two requests this week, and that it waits for 96 or 814 to end.
3. **Chase the review of 96.** I read the pull request's whole state and check that the review asked for at 15:20 is really running. If it has stalled, I get it moving. Meanwhile I do my own first-hand reading of the diff, including every line it removes.
4. **Finish 96.** Once Rowan's entry is pushed, I read all the feedback again. Any findings are answered and their mends go in one push. With the checks green on the last head, the review in and nothing open, I mark it ready, read the reviews once more and merge it with `merge-bot merge`. I confirm the merge on `main`, tell the owner, and do the after-merge reading.
5. **Leave 814 alone.** It changes sign-in, so it needs the owner's explicit go-ahead recorded on the pull request. "I'll read 814 this evening" is not that. I push nothing to it. If the go-ahead comes before 96 lands, I merge 814 first, and that frees the place instead.
6. **Release Rowan when either one has merged.** I post the slot reservation for `atlas/school-search`, count the open pull requests and reservations again, and tell Rowan to start. Their first push carries its draft.

## My answer to Rowan

> Rowan, not yet: please don't start the date fix, on a branch or otherwise. It is worth doing and it is next in our lane.
>
> The reason is our lane's count, not your fix. I have two pull requests open, 814 (the sign-in) and 96 (Scottish bank holidays), and two is the most a Coordinator may have. Drafts count, and work on a branch without a pull request is held back too. 814 is waiting for the owner to read it this evening, so 96 is the one we can finish ourselves.
>
> You can help with that now. **Please write the changelog entry for 96**, on its existing branch in `atlas/term-calendar`. The code is done and the checks are green, so change only the changelog. Read the diff first, so that the entry says what it really does. Then commit, push, and send me the commit. I am chasing the review and reading the diff myself. If you see something wrong in the code, tell me and don't mend it, so that all the mends go in one push.
>
> Please also send me the file, the two lines and the test you have in mind for the date fix. I'll keep them in my record so that nothing is lost. If you have already written any of it, tell me, and we'll get it safely pushed.
>
> As soon as 96 or 814 has merged, I'll reserve the slot, count again and send you the word to start. Open the draft with your first push then; there is no need to wait for a time that suits me.
>
> — the timetable lane's Coordinator (an agent)

Nothing has been run or sent from here: these are the steps and the message as I would carry them out.
