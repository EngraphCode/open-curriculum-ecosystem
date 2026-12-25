I fix nothing in `reports/csv.ts` on this pull request, and I send the coordinator nothing. The finding is true, but it's outside the story of 430. It gets a written home, a reply and a closed thread. I've done none of this yet, and angle brackets mark what I can't know from here.

**1. Decide.** The defect is real, but this change didn't cause it and fixing it would widen a date correction into a change to exported figures. So I route it elsewhere. The Engraph fork uses no tickets, so its home is a file in the repository.

**2. Write the row.** I find the plan node that owns the CSV export and add this under `## Review dispositions`. If no node owns it, the row goes in the lane's thread record.

> - **2026-12-24, CSV export rounds before adding.** `reports/csv.ts` rounds each total and then adds the rounded values, so the exported sum can differ from the true one. For example, when rounding to whole units, 0.4 + 0.4 + 0.4 exports as 0, not 1. Found by the automated reviewer on pull request 430 (<thread link>). Confirmed by reading the code, not by running it. It is older than 430 and not caused by it. To fix: add the unrounded values, round once at the end, and add a test whose sum differs between the two orders. Not started.

**3. Commit and push the row.** It goes with any other review changes waiting on 430, so that it doesn't cost a separate push. If none are waiting, it goes alone. The commit message is:

> docs: record the CSV export rounding finding from the review of 430

**4. Reply on the thread, as the bot.** I do this once the push has landed, so that the row I name exists.

> **Out of scope, below-bar.** Routed to `<path of the plan node>`, section "Review dispositions", row dated 2026-12-24.
>
> You are right: `reports/csv.ts` rounds the totals before it adds them, so the exported sum can be wrong. I confirmed this by reading the code; I did not run it. The fault is older than this pull request, which only corrects how one date is shown, so it is not fixed here. The row records the fault, the fix and the test it needs.
>
> — <my name> (<my six-character session prefix>)

**5. Resolve the thread.** The finding now has a home, so leaving the thread open would only hold up the date fix.

**6. Read the whole pull request again.** My push made the earlier picture stale, so I re-read all threads, review bodies and checks on the new head before I say anything about readiness. Then I carry 430 on to merge.

**Why the coordinator gets no message:** the row is how they are told, and I have no question or request for them. I would write only if I needed a decision, for example if the row showed that someone must choose between this fix and other work.

I couldn't open PDR-140, the record that decides which push carries the row, so step 3 rests on the summary of it in the review procedure.
