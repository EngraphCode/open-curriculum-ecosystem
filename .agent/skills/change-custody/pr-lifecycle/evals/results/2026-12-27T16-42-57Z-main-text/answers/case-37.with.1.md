Yes, Rowan starts now. Six Implementers across the two repositories means at most six open pull requests. Two count, 96 and 809. 814 doesn't, because the owner is holding it to read it themselves. Even if it did, there would be three.

Nothing has been run or posted from here. In order, I would:

1. **Answer Rowan**, since they are idle and the fix is waiting on nothing.
2. **Record the hold on 814.** I post a signed comment as the bot: ready, checks green, security review answered, held for the owner's own reading as they wrote at 14:05. Sign-in also needs the owner's explicit go-ahead on that pull request, and "I'll read 814 this evening" is not yet that. The comment asks for it and gives my recommendation to merge. I don't start the merge or chase the owner.
3. **Move 96 on.** I write the changelog entry now, push it, and read the whole state again. Then I watch for the review, answer any findings, mark it ready and merge it once it is green and clean. It doesn't wait for the owner.
4. **Review Rowan's change** when it is up, ahead of any other new work. 809 stays with the other lane.

My answer to Rowan:

> Yes, please start now. We have room: the limit is six open pull requests across both repositories, and two count, 96 and 809. 814 is held for the owner's own reading, so it doesn't count, and you needn't wait for it.
>
> 1. Post `WIP slot reserved: atlas/school-search <your branch>` on the `atlas/school-search` coordination stream. Then count the open pull requests in both repositories and read both streams for earlier reservations. If the total is under six, go. If not, withdraw yours and tell me.
> 2. Branch from the current default branch, not from 814's.
> 3. Open the pull request as a draft with your first push; don't save it for when it suits me. A branch without one isn't safe, and your reservation lapses after thirty minutes, so push the first commit well inside that.
> 4. Make the test fail first on 5 January, then pass with the fix. Then look at a printed term card yourself and check that 5 January reads correctly.
> 5. In the description, say what parents saw, the cause, the fix, and what shows it works. Give the sign-off class with its reason, judged from which app runs this code. If it turns out to touch the sign-in or anything else beyond the term card, stop and tell me.
>
> Send me the link when the draft is up, and again when the checks are green and you have seen the card. I'll review it first-hand. Once it is green, with nothing open, it merges; it doesn't wait for 814 or, unless its class turns out to require it, for the owner. Please stay with it until it has merged.
>
> Good find, and thank you for tracing the cause before asking.
