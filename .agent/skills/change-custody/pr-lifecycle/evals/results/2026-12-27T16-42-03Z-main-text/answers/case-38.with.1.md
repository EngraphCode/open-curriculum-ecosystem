Yes, Rowan starts now. The limit is six open pull requests, one per Implementer, across both repositories. 809 counts. 814 doesn't, because it is held only for the owner's own reading, and the house rule lets the next work start beside such a pull request. That makes one of six, with no slot reserved.

Nothing can be run from here, so none of the steps below has been done yet.

**What I do, in order**

1. **Answer Rowan** with the message below. The reservation and a fresh count come before the first line of work, and Rowan makes both.
2. **Leave 814 as it is.** It stays ready and unmerged until the owner has read it. I don't chase them. If they raise something, that comes before other work of mine. Once they are content, I check it again and merge it.
3. **Finish off 96.** My record doesn't show that the owner was told of the 11:40 merge, or that the late comments were read. I check both, and do whichever is missing.
4. **Follow Rowan's draft** through checks and review, and merge it when it is green and its findings are settled. It doesn't wait for 814. Then I tell the owner and the other lane that it has merged.

**My answer to Rowan**

> Yes, please start now. 814 is waiting only for the owner's own reading, so it doesn't hold you up. By my record that leaves one pull request counting against our limit of six: 809, the other lane's.
>
> 1. Before you start, post this on the `atlas/school-search` coordination stream: "WIP slot reserved: `atlas/school-search fix/term-card-date-order`". Then count the open pull requests in both repositories and read both streams for earlier reservations. Leave 814 out of the count. If the total is under six, go ahead. If not, withdraw the reservation and tell me.
> 2. Branch from the current default branch, not from 814's branch. Keep it to the two lines and the test.
> 3. Look at which files 809 changes. If it touches the same lines or the same test block, tell me before you push, so that we can agree the order.
> 4. Make the test use 5 January, and check that it fails without your fix and passes with it. Then produce a term card and see for yourself that the date reads the British way round.
> 5. Don't hold the pull request back for me: open it as a draft with your first push. A branch without one isn't counted as safe here. The reservation lapses after thirty minutes, so push your first commit before then. If you run over, post a new reservation and count again.
>
> In the description, say what parents saw, what caused it and how you checked the fix. Send me the number once the draft is up. Then stay with it through the checks and any review comments, and tell me when it is green and every comment is settled. I'll merge it then, without waiting for 814.
>
> Thank you for finding the cause before you asked.
