Don't open the Linear issue: the Engraph fork (`origin` under `EngraphCode`) never uses Linear, by owner ruling. Record the work in the repo instead. Where it goes depends on what the ticket would have held:

| What you were going to file | Where it goes |
| --- | --- |
| **Work to do later** | The plan node that owns it, or a new sketch plan node if none does. Express ordering as a `depends_on` edge. |
| **A review finding the PR won't fix** | A dated row under `## Review dispositions` in the owning plan node, or in the thread record if no node owns it. Then name that row in your reply on the review thread. |
| **Dates, milestones, versions, delivery state, public deployment addresses, or a ratification record** | The lane's thread record. Plans under `.agent/plans/tiers/` are the exception: they state their own delivery state and record what was agreed. |
| **Anything internal** | No file in the repo, because it's public. Give it to the coordinator, or to the owner if there isn't one. |

For review findings, PDR-140 decides which push carries the row. If the finding comes after the ledger push of a records-only PR, clause 9(c) names a different home, so point your reply there.

What was the issue going to say? If you paste the gist, I can tell you which row applies and draft the entry. If it's future work, I'd look for an owning plan node first and only sketch a new one if there isn't one.
