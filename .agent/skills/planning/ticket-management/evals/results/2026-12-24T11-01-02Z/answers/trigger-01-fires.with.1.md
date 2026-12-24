Write it in the repo, not in a ticket: the Engraph fork never uses Linear.

1. **Add a dated row to the plan.** Put it in the `## Review dispositions` section of the plan node that owns the work. If no plan node owns it, put the row in the lane's thread record instead.
2. **Make the row usable later.** Include what the fault is, who found it, a link to the review thread, the general shape of the fix, and whether it blocks anything.
3. **Reply on the review thread and name that row.** The row and the reply then point to each other.

- **If the fix needs scheduling:** put that work in the plan node that owns it, or in a new sketch node if there isn't one. Set its order with a `depends_on` edge, because "later" in prose is easily lost.
- **If the finding contains anything internal:** don't put it in any file, because the fork is a public repository. Give it to the coordinator, or to the owner if there is no coordinator.
- **Which push carries the row:** PDR-140 decides this. If the pull request is records-class and its ledger push has already happened, clause 9(c) names a different home, and your reply should name that one. I haven't read PDR-140 itself, so check that clause if this applies.

This comes from the ticket-management skill's section on the fork. My search of the current directory found no mention of Engraph, so I can't tell you which plan node owns this. If you send me the finding and the path to your fork checkout, I can find the right node and draft the row and the reply.
