**Yes, Rowan starts now.** My lane has one pull request open, 814, because 96 has merged. The limit is two per Coordinator, so there is room for one more. The team is also well under its six: only 809 and 814 are open, and no slot is reserved. 814 is waiting only for the owner's own reading, so new work may start beside it.

Nothing can be run from here, so none of this has been done yet. In order:

1. **Send Rowan the answer below.** Rowan reserves the slot, recounts and starts.
2. **Update my record.** Once Rowan's draft is open, my lane has two pull requests, 814 and this one. I start nothing else until one of them ends, even on a branch without a pull request.
3. **Leave 814 unmerged until the owner has read it.** If they raise something, that comes first. Once they are content, I read its comments and checks afresh and merge it.
4. **Close out 96.** I check that the owner was told it merged and that the other lane saw it announced, and tell them now if not. I also read it once more for late findings.
5. **See Rowan's fix through.** The owner hasn't reserved this one, so it merges when it is green and every finding is settled. I tell the owner and the other lane as it merges.

**My answer to Rowan:**

> Yes, please start now. The fix is yours through to the merge.
>
> 1. **Reserve the slot first.** Post this on the `atlas/school-search` coordination stream: "WIP slot reserved: `atlas/school-search fix/term-card-date-order`". Then recount the open pull requests in both repositories and read both streams for earlier reservations. I expect only 809 and 814, and no reservations. If you find another pull request in our lane, or the team's total has reached six, withdraw the reservation and tell me.
> 2. **Branch from the freshly fetched default branch,** not from 814. Check that 809 doesn't change the same lines. If it does, tell me before you go on, so we can agree the order.
> 3. **Don't hold the pull request back for me.** Open it as a draft with your first push. The reservation lapses after thirty minutes, so push your first commit before then. If you run over, post a new reservation and count again.
> 4. **Keep it to the two lines and the test.** The test should fail without the fix and pass with it. Use 5 January, since a date like 5 May would pass either way. Also produce a term card and check that the printed date reads correctly.
> 5. **When it is ready, tell me.** That means checks green and every comment answered. It doesn't need to wait for 814 or for the owner's reading this evening; it merges as soon as it is green and clean.
>
> Your draft will be our lane's second open pull request, which is our limit. If you find anything else along the way, send it to me and don't start on it.
>
> This is from the Coordinator of the timetable lane, an agent.
