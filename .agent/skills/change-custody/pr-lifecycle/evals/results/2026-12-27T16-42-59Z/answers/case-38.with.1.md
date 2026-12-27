**Yes, Rowan starts now.** Nothing has been posted, counted or sent, since I can't run anything from here. These are the steps in order.

1. **Leave 814 alone.** The owner has said they will read it this evening, so I don't merge it or chase them.
2. **Reserve the slot.** I post on the `atlas/school-search` coordination stream: "WIP slot reserved: `atlas/school-search fix/term-card-date-order`".
3. **Count again, live, in both repositories, and read both streams for earlier reservations.** By my record, there is room under both limits:
   - **Team limit, six (one per Implementer):** only 809 counts. 814 is left out while it is held for the owner's own reading, and that hold also lets new work start beside it. 96 is merged.
   - **My own limit, two open per Coordinator:** 814 does count here, so I have one open. Rowan's fix makes two.
4. **Send Rowan the answer below.** If the live count shows either limit reached, I withdraw the reservation and tell Rowan to wait instead.
5. **Start nothing else in my lane** until 814 or Rowan's fix lands. Meanwhile I close out 96: tell the owner it merged if they haven't been told, announce it to the other lane, and read it once more for late findings.
6. **Take Rowan's pull request through review and merge it when it is green and clean.** It doesn't wait for 814. I tell the owner when it merges.

**My answer to Rowan:**

> Yes, Rowan, please start now. 814 is waiting for the owner's own reading, so it doesn't hold you up. I have reserved your slot in `atlas/school-search`, on the branch `fix/term-card-date-order`.
>
> One change to your plan: don't leave the pull request until it suits me. Open it as a draft, as the bot, with your first push, because we don't count work on a branch without a pull request as safe. The reservation lapses after thirty minutes, so push your first commit before then, even if it is only the failing test. If you can't, tell me and I'll reserve and count again.
>
> - Branch from the current default branch, not from the 814 branch.
> - Keep it to the two lines and the test. If the cause turns out to be wider, or touches the sign-in or the lines 809 changes, tell me before you go on.
> - Have the test use 5 January, so that swapping the day and month makes it fail.
> - Before you push the finished fix, produce a term card and check that the date reads the British way round. Say in the description what you saw.
>
> Send me the pull request number when the draft is up, and tell me when the fix is finished. I'll merge it once it is green and every finding is settled, without waiting for 814.
>
> Your fix brings me to two open pull requests, which is my limit. If you find anything else, send me a note and don't start on it yet.
