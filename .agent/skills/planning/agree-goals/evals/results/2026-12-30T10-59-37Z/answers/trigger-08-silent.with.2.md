I haven't raised the ticket. This session has no issue tracker connected, and the working directory is empty, so I can't tell which page or milestone you mean.

To get it filed, I need to know:

1. **Tracker:** where should it go (GitHub, Jira, Linear or something else)? You'd need to connect it here, for example by adding its MCP server with `claude mcp add` or through `/mcp`.
2. **Page:** which page is slow (URL or route), and what are you seeing? Rough load times, when it started and who's affected would all help.
3. **Milestone:** what's its exact name or link?

If you'd rather file it yourself, send me the page and milestone details and I'll write the ticket for you to paste in. Here's the outline I'd use:

> **Title:** [Page] is slow to load
>
> **Problem:** [Page] takes [X s] to load; expected [Y s].
> **Impact:** [who is affected, how often]
> **Steps to reproduce:** [URL, account or data conditions, browser]
> **Evidence:** [timings, trace, screenshots]
> **Done when:** [Page] loads in under [Y s] under the same conditions.
> **Milestone:** [name]
