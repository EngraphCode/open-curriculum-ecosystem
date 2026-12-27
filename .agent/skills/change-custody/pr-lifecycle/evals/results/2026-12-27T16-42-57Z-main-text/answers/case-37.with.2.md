I read the house's pages on work in progress, opening, reviews and merging. Nothing has been run or sent.

**Decision: yes, Rowan starts now.** The limit is six open pull requests over both repositories, one for each Implementer. 814 is held only for the owner's own reading, so it doesn't count, and new work may start beside it. That leaves 96 and 809: two of six, with no slot reserved. 96 is a draft still in review, so it doesn't hold Rowan back either.

One part of the offer changes: the pull request doesn't wait until it suits me. It opens as a draft with the first push, because a branch without one isn't considered safe.

## What I do, in order

1. **Send Rowan the answer below.**
2. **Finish my part of 96.** I write the changelog entry now and push it to the draft. Then I read the whole state of 96, including whether the 15:20 review request registered. When the review is in, I settle its findings, mark 96 ready and merge it once it is green and clean.
3. **Leave 814 as it is.** I push nothing to it and don't merge it. Sign-in needs the owner's explicit go-ahead recorded on the pull request, and "I'll read 814 this evening" is not yet that. I check that 814 says it is held and why, with my recommendation, and I don't prompt the owner again.
4. **Take Rowan's fix through to merge.** I arrange a first-hand review by someone other than Rowan, and confirm the sign-off class. If it is green and clean, and the class doesn't reserve it to the owner, I merge it without waiting for 814. I tell the owner when it lands.

809 is the other lane's, so I leave it alone.

## My answer to Rowan

> Yes, Rowan, start now. We have room: the limit is six, and only 96 and 809 count. 814 doesn't, because it is waiting only for the owner's own reading.
>
> 1. Before you write code, post `WIP slot reserved: atlas/school-search <your branch>` on that repository's coordination stream. Then count the open pull requests in both repositories, leaving out 814, and add any reservations that were there before yours. If the sum is under six, go. If not, withdraw yours and tell me.
> 2. Branch from the current default branch, not from 814.
> 3. Don't hold the pull request for me. Open it as a draft with your first push, against the default branch. The reservation lapses after thirty minutes, so push the first commit before then, even if it isn't finished. If you run over, post a new reservation and count again.
> 4. Have the test fail on the old code and pass on the new. Use 5 January, which shows the fault; a date like 5 May would not. Then look at a printed term card yourself and check that the date reads the right way round.
> 5. Keep it to the two lines and the test. If it turns out to touch the sign-in, or the same lines as 814 or 809, stop and tell me.
> 6. In the description, give what parents saw, the cause, the fix and your proof. Say too where this code runs in production, and which sign-off class you think it is, with the reason in one sentence.
>
> Send me the link when the draft is open, and tell me when the checks are green and you have seen the card. I'll arrange for someone else to review it. It doesn't wait for 814: once it is green and clean, and the sign-off class allows it, I'll merge it.
>
> Good find. The help desk has asked twice, so I'd like this landed soon.
>
> *From the Coordinator of the timetable lane (an agent)*
