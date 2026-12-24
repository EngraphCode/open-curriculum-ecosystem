It goes in the plan estate, not in a ticket. The Engraph fork never uses Linear, by owner ruling, so nothing gets minted there, not even as a placeholder.

- **The work itself:** put it in the plan node that already owns test tooling or dependency work. If no node owns it, create a new sketch node for it. A deferred major version upgrade is the skill's own example of this case.
- **Its order:** if something must land first, record that as a `depends_on` edge on the node. Saying "later" in prose doesn't count as sequencing.
- **The January date:** put this in the lane's thread record, which holds dates, milestones and versions on the fork. If the plan is under `.agent/plans/tiers/`, it also states its own delivery state.
- **Anything internal:** if the reason for waiting is internal, keep it out of the repo, which is public. Give it to the coordinator, or to the owner if there isn't one.

In the node, record what is being upgraded and to which version, why it waits, what must be true before it starts, and where the evidence is (changelog, failed trial or advisory). Leave out implementation detail that will be stale by January.

I couldn't tell whether an owning node already exists: this checkout has no plan files under `.agent/plans/` and no mention of a test library. **I'd search the plan estate in the full checkout first, and only create a sketch node if nothing there owns the work.**

If you point me to that checkout and tell me the library, target version and reason for the wait, I can find the owning node or draft the sketch.
