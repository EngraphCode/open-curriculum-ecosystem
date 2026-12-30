# Plan: new search page

The working directory is empty: there's no code, spec, or existing search to build on. This plan therefore rests on the assumptions below, and I haven't saved it to a file.

## Goal
A user can type a query on one page, find the right item, and open it.

## Assumptions to confirm
- It searches one type of content that already exists in a database.
- Keyword search is enough for the first version, with no semantic search or personalisation.
- Users only see results they already have permission to view.

**Not in version 1:** autocomplete, saved searches, search history, and ranking based on user behaviour.

## Steps

| # | Step | Finished when |
|---|---|---|
| 1 | **Agree the scope:** what is searchable, which fields, which filters, and who can see what. Collect 20 real queries with the result each should return. | The scope and query list are written down and approved. |
| 2 | **Choose the search engine.** Start with the database's built-in full-text search, and move to a dedicated engine only if it fails the targets below. | The 20 queries have been tried on realistic data and the choice is recorded. |
| 3 | **Build the search endpoint:** query, filters, sorting, pagination, input validation, and permission checks on the server. | Tests pass for normal, empty, invalid, and unauthorised requests. |
| 4 | **Build the page:** search box, results, filters, and pagination, with the search state kept in the URL. | A user can search, filter, and open a result from start to finish. |
| 5 | **Handle the other states:** before searching, loading, no results, and error with retry. Ignore late responses from older queries. | Each state has a test. |
| 6 | **Check quality:** relevance, speed, accessibility, and small screens. | Every item in the checklist below passes. |
| 7 | **Release behind a feature flag**, to a small group first. Log errors, response time, and zero-result searches. | It is live for everyone, and turning the flag off has been tested. |

Once the endpoint's request and response format is agreed, steps 3 and 4 can run in parallel.

## How we will know it is done
The numbers are proposed targets, so adjust them in step 1.

- [ ] **Relevance:** the expected result is in the top 5 for at least 18 of the 20 queries.
- [ ] **Speed:** 95% of searches respond within 500 ms, at expected traffic and data size.
- [ ] **Permissions:** tests show that restricted items never appear in results, counts, or filters.
- [ ] **Shareable:** reloading, going back, or opening a copied link restores the same query, filters, and page.
- [ ] **Resilient:** empty, very long, and special-character queries cause no errors, and query text is never rendered as HTML.
- [ ] **Accessible:** the page works by keyboard alone, announces result updates to screen readers, and has no serious issues in an automated check.
- [ ] **Responsive:** it works at 320 px width and in the browsers you support.
- [ ] **Released:** it has run for everyone for one week with search errors below 0.5%.

## Main risks
- **Poor relevance:** test the 20 queries in step 2, before building the page.
- **Leaked private data:** filter by permission inside the search query, not after results return.
- **Stale results:** if you use a separate index, agree how quickly changes must appear and test it.

## Questions for you
1. What are people searching for, and roughly how many items are there?
2. Where is the code, and which stack does it use?
3. Does this replace an existing search page? If so, we need its current usage as a baseline, plus redirects for old links.

With the code location, I can turn this into specific files and tasks.
