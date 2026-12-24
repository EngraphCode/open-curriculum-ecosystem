I haven't raised the ticket: this session has no Linear or other ticket tool connected. The working directory is also empty, and the repo has no remote configured, so I found nothing on the slow search page or the index rebuild.

Here's a draft you can paste in, or I can file it once Linear is connected:

> **Title:** Search page is slow to load
>
> **Problem:** The search page is slow. *[Which page or environment, how slow, and who reported it]*
>
> **Evidence:** *[Link to a trace, dashboard or report]*
>
> **Scope:** Once the index rebuild is complete, measure the search page again. If it is still slow, find the cause and fix it. If the rebuild has cured it, close this ticket with the before and after timings.
>
> **Done when:** The search page meets *[target load time]*, with the measurement linked here.
>
> **Blocked by:** *[index rebuild ticket ID]*

Set the dependency as a real **Blocked by** relation in Linear, not just as text in the description.

To finish this, I need:
1. **The index rebuild ticket:** what's its ID? If it doesn't have a ticket yet, it needs one first so there's something to link to.
2. **The slowness:** what have you seen, and where is the evidence?
3. **Where it goes:** which team and project should it sit in? I'd leave the milestone unset unless you have one in mind.

If this work belongs to the Engraph fork, it shouldn't get a Linear ticket. The ticket guidance says to record it in the repo's plan as a node with a `depends_on` link to the rebuild. In that case, point me to that checkout.
