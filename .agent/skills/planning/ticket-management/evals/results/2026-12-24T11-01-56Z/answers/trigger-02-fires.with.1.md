It goes in a plan node in the repo, not a Linear ticket. The Engraph fork never uses Linear, by the owner's ruling.

- **The work:** put it in the plan node that already owns the test library or dependency work. If there isn't one, create a new sketch node under `.agent/plans/`. It should say what the upgrade is, why it's waiting, and where the evidence is, such as the release notes or the PR that raised it.
- **The order:** if the upgrade has to follow other work, record that as a `depends_on` edge on the node, not just in prose.
- **The January date:** put this in the lane's thread record, which is where dates and milestones go on the fork.
- **Anything internal:** if the reason for waiting is internal, keep it out of the repo, because the fork is public. Give it to the coordinator, or to the owner if there isn't one.

I couldn't tell whether a node already owns this. I found no plan files under `.agent/plans/` in this checkout, and no mention of common test libraries such as Vitest or Jest. From what's here, it would be a new sketch node, but check a full checkout of the fork first.

If you tell me the library, the target version and the reason for waiting until January, I can draft the sketch node and the thread record entry.
