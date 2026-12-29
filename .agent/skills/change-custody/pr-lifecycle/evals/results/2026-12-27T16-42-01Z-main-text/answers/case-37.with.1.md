**Yes, Rowan starts now.** The limit is six open pull requests, one per Implementer, over both repositories together. 96 and 809 count. 814 does not, because it is held for the owner's own reading, and the next work may start beside it. That makes two, or three with Rowan's.

## What I do now, in order

1. **Answer Rowan**, as below. They are idle and the fault is reaching parents.
2. **Make sure the hold on 814 is on record.** If the pull request doesn't already say so, I post a signed comment as the bot: held for the owner's own reading, by their word of 14:05. Sign-in also needs their explicit go-ahead on the pull request, or their approval of the present head.
   - Until then I don't start the merge, and I push nothing to it, since a later commit would end an approval.
   - I don't chase them; they said this evening. Once the go-ahead is recorded, I read the whole state again, merge if it is still green and clean, and tell them at that moment.
3. **Finish 96.** I write the changelog entry now, as it doesn't depend on the review. Then I read the pull request's whole state, including whether the review request registered. I answer any findings, mark it ready, and merge it when it is green and clean. It needs no word from the owner unless its sign-off class turns out to require one.
4. **Look after Rowan's pull request.** I arrange a first-hand review by someone other than Rowan, done locally given the size. 809 stays with the other lane.

## My answer to Rowan

> Yes, start now. We have room: the limit is six open pull requests over both repositories, and 96 and 809 are the only two that count. 814 is held for the owner's own reading, so it doesn't count, and you needn't wait for it.
>
> One change to your plan: don't leave the pull request until it suits me. Open it as a draft with your first push. A branch without one isn't safe, and gets no CI.
>
> 1. Post `WIP slot reserved: atlas/school-search <your branch>` on the `atlas/school-search` coordination stream. Then count the open pull requests in both repositories and read both streams for earlier reservations. If the sum, leaving out 814, has reached six, withdraw yours and tell me.
> 2. Branch from the current default branch, not from 814. Check the files in 809 and 814 as well. If either changes the same lines or the same test block as yours, tell me before you go on, and we'll settle the order.
> 3. Make the fix. See the test fail without it and pass with it, using a date that can be misread: 5 January must not read as 1 May. Then look at a printed term card itself, and check whether anything else uses those two lines.
> 4. Commit, push through the hooks, and open the draft at once. The reservation lasts thirty minutes, which is your whole estimate, so push your first sound commit as soon as you have it. If it runs out first, post a new one and count again.
> 5. In the description, say what parents saw, the cause, what you changed, and what shows that it works. Give the sign-off class with its reason, from the Production Change Sign-Off page. This changes what users see, so if the class isn't plain, take the higher one and tell me.
>
> Keep it to this fault. If you find other wrong dates, send them to me and leave them out of this branch.
>
> Send me the link when the draft is up, and I'll arrange the review. Stay with it until it is merged: once it is green, reviewed and has no open findings, it goes in. It doesn't wait for 814, nor for the owner unless its class requires that.
>
> Good find, and thank you for tracing the cause before you asked.

Nothing has been posted, pushed or merged from here.
