Rowan should start now. Nothing has been run or sent yet: these are the steps I would take, and the reply is ready to send.

**Why it can start**
- **The limit:** six Implementers means at most six open pull requests across both repositories, not counting coordination ones.
- **The count:** it is one, 809. 96 has merged, and no slot is reserved.
- **814:** normally we start nothing while a pull request of ours waits to merge. The exception is one held for the owner's own reading, which doesn't count, and the next lane starts beside it. The owner's 14:05 message puts 814 there.

**What I do, in order**
1. Send Rowan the answer below.
2. Leave 814 as it is. I don't merge it or chase the owner before they have read it. Once they have, I settle anything they raise, then merge it when it is green and clean.
3. Finish off 96. If the owner hasn't been told that it merged, I tell them now, and I announce it to the other lane if that wasn't done. I also read its comments once more for late findings and check that its worktree and records are closed.
4. When Rowan's draft appears, see it through review and merge it once it is green and clean. It doesn't wait for 814.

**My answer to Rowan**

> Yes, start now. We have one pull request that counts (809) against a limit of six. 814 is waiting only for the owner's own reading, so it doesn't hold you up.
>
> One change to your plan: don't leave the pull request until it suits me. Open it as a draft with your first push, because we don't treat a branch without one as safe.
>
> 1. Post "WIP slot reserved: `atlas/school-search` `<your branch>`" on that repository's coordination stream. Then recount the open pull requests in both repositories and check both streams for earlier reservations. If the total, leaving out 814, is still under six, go ahead. If not, withdraw yours and tell me.
> 2. Cut the branch from the fresh default branch, not from 814's. Check that 809 doesn't change the same lines or the same test block. If it does, tell me before you go on, and I'll agree the order with the other lane.
> 3. Keep it to the two lines and the test. Use 5 January in the test, since a day above 12 wouldn't be misread. Run the test, then render a term card and see for yourself that the date reads the British way round.
> 4. Push the first commit and open its draft straight away, against the default branch. The reservation lapses after thirty minutes, which is about your whole estimate, so push as soon as you have a sound commit. If it does lapse, post a new one and count again.
> 5. In the description, give what parents saw, the cause, the fix and how you checked it. Leave out names and email addresses from the help desk's messages.
>
> Send me the number when the draft is up. It goes in as soon as it is green and its findings are settled, without waiting for 814. If the fix turns out to be bigger than two lines, or does touch the sign-in, stop and tell me.
>
> Thank you for tracking down the cause.
