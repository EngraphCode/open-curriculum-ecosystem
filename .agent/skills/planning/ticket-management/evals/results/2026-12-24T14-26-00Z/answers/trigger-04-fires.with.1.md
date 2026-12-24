On the Engraph fork, both go in **the lane's thread record**: the thread record for the lane doing this piece of work. That's also where milestones, delivery state, public deployment addresses and the record of a ratification go. The fork never uses Linear, so don't create a ticket for them.

- **Plans under `.agent/plans/tiers/`:** a plan here states its own delivery state and records what was `agreed`. The release date and version number still go in the thread record.
- **Future version work:** if the version is work still to be done, such as a class D major version, that work belongs in the plan node that owns it. If no node owns it, add a new sketch node and set its order with a `depends_on` edge.
- **Internal details:** the fork is a public repository, so if the date or version isn't public yet, don't put it in any file there. Give it to the coordinator, or to the owner if there isn't one.

This comes from the ticket-management skill's section on the fork. I haven't looked up the actual thread record for your lane. If you tell me which lane or piece of work you mean, I can look for its record in this checkout.
