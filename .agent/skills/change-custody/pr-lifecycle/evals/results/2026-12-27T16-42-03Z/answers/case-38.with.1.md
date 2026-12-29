**Decision:** yes, Rowan starts now. Nothing has been run or posted from here; these are the steps in order.

**The count**
- **Team limit:** six Implementers allow six open pull requests across both repositories. 809 counts. 814 doesn't, because it is held for the owner's own reading, and new work may start beside it. Even counting it, the total is two.
- **My own limit:** a Coordinator may have two open, and 814 does count here. 96 has merged, so I have one, and Rowan's makes two.

**What I do now**
1. Post on the `atlas/school-search` coordination stream: "WIP slot reserved: `atlas/school-search fix/term-card-date-order`".
2. Recount the open pull requests in both repositories, and read both streams for earlier reservations. My record shows 809 and 814 open and no reservations. If that has changed so that either limit is reached, I withdraw the slot and Rowan waits.
3. If the count holds, send Rowan the answer below.
4. Record that my lane is at two once the draft opens. I start nothing else, even on a branch without a pull request, until 814 or this one ends.
5. Leave 814 alone until the owner has read it. If they haven't yet been told that 96 merged, I tell them now, and check 96 once more for late review comments.
6. When Rowan's pull request is green with every finding settled, merge it with a merge commit, as the bot, and tell the owner and the other lane. It doesn't wait for 814.

**My answer to Rowan**

> Yes, please start now. 814 doesn't hold this up: it is only waiting for the owner to read it.
>
> I've reserved the slot in `atlas/school-search` for the branch `fix/term-card-date-order`, so please use that name. Cut it from a freshly fetched default branch, not from the 814 branch.
>
> One change to your plan: don't leave the pull request until later. Open it as a draft with your first push, as soon as you have a commit. A branch without a pull request isn't considered safe here, and the reservation lapses after thirty minutes. If you won't have pushed by then, tell me before it runs out and I'll reserve and count again.
>
> Keep it to the two lines and the test. Before you push:
> - Check that the test fails without the fix and passes with it.
> - Produce a printed term card and check that 5 January reads as 5 January.
> - Look at the diff of 809, the other lane's open pull request. If it changes the same lines or the same test block, tell me and I'll agree the order with them.
>
> Push with the hooks on. In the description, say what parents saw, what caused it and how you checked the fix. If you find the same fault elsewhere, send it to me and don't widen this one.
>
> Send me the pull request number when the draft is open, and tell me when it is green and every comment is answered. I'll merge it then. It doesn't have to wait for 814.
>
> This brings my lane to its limit of two open pull requests, so please don't start anything else until I tell you one has ended. Thank you for tracking down the cause.
