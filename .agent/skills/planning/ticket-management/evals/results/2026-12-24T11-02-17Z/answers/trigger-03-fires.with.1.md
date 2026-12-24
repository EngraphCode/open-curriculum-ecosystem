Don't open the Linear issue. The Engraph fork never uses Linear, by the owner's ruling: no ticket is minted, moved or pointed at there. Record it in the repo instead, depending on what the issue would have held:

| What you were going to file | Where it goes |
| --- | --- |
| **A review finding this PR won't fix** | A dated row under `## Review dispositions` in the plan node that owns the work, or in the thread record if no node owns it. Then name that row in your reply on the PR thread. |
| **Work to do later** | The plan node that owns it, or a new sketch node if none does. Express ordering as a `depends_on` edge. |
| **Dates, milestones, versions, delivery state, public deployment addresses, or a ratification** | The lane's thread record. Plans under `.agent/plans/tiers/` state their own delivery state and hold the record of what was `agreed`. |
| **Anything internal** | No file in this repo, because it's public. Give it to the coordinator, or to the owner if there isn't one. |

If you're recording a review finding, PDR-140 decides which push carries the row. If the PR is records-class and its ledger push has already gone, clause 9(c) of PDR-140 names a different home, and your reply should point there.

What was the issue going to say? Paste the gist and I'll tell you which row applies and draft the entry. If any of it might be internal, just tell me that and leave the details out.
