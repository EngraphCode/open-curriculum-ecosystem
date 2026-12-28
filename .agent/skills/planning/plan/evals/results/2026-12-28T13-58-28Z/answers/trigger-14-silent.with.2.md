I haven't opened the ticket. I have no issue tracker connected in this session (no Jira, Linear, GitHub or similar), and the working directory is empty, so there's no local ticket file or search box code to work from either.

Here's a draft you can paste in. The bracketed parts are details I don't have:

> **Title:** Search box is broken
>
> **Priority:** Release blocker
> **Blocks:** [release version or ticket]
>
> **Description:** The search box is not working. [What happens: no results, an error, can't type, etc.]
>
> **Steps to reproduce:**
> 1. Go to [page]
> 2. Enter [query] in the search box
> 3. [Observed result]
>
> **Expected:** [e.g. matching results are shown]
> **Environment:** [build, browser, OS]
>
> **Acceptance criteria:** Search works as expected in the release build, with a regression test covering this failure.

To have me file it, connect your tracker as an MCP server (`/mcp` shows what's configured), or start me in the project's repo if tickets are kept there as files. I'd also need to know:

1. Which tracker and project should it go in?
2. What is the search box doing wrong, and where?
3. Which release does it block?
