I couldn't open the ticket. This session has no issue tracker connected, and the working directory is empty, so there's no code, ticket file or tracker config to work from.

Here's a draft you can paste into your tracker:

> **Title:** Search box is broken
>
> **Type:** Bug
> **Release blocker:** Yes
>
> **Description:** The search box is not working. This must be fixed before the release ships.
>
> **Steps to reproduce:** _TBD_
> **Expected:** _TBD_
> **Actual:** _TBD_
> **Environment / version:** _TBD_
> **Blocks:** _release name or ticket_

To have me file it, connect your tracker (for example, by adding its MCP server with `claude mcp add`), or tell me the repo path if your tickets are kept as files.

I'd also need two details:
1. **What's broken?** For example, it won't accept input, returns no or wrong results, or throws an error. Include where it happens.
2. **Which release does it block?** If your tracker links blockers to a release ticket or milestone, send me that too.
