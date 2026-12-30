# Plan: new search page

The project directory is empty: there's no code, spec, or existing search to build on. This plan therefore rests on assumptions, and the numbers are proposed targets for you to confirm. I haven't saved it to a file.

## Outcome
A user can type a query, find the right item, and open it, on desktop or mobile.

## Assumptions
- It searches one type of content that we already store.
- It is a web page with a backend we control.
- Users see only results they have permission to see.

**Not in the first version:** autocomplete, saved searches, personalised ranking, and semantic search.

## Steps

| # | Step | Finished when |
|---|---|---|
| 1 | **Settle the scope:** content type, searchable fields, filters, permissions, and data size. Collect 20 real queries, each with its expected result. | The answers and query set are written down and agreed. |
| 2 | **Choose the search engine.** Start with the main database's built-in full-text search, and add a dedicated engine only if it misses the targets below. | The 20 queries have been run on realistic data and the choice is recorded. |
| 3 | **Build the search API:** query, filters, sorting, pagination, permission checks, and input limits. | API tests pass, including one proving that restricted items never appear. |
| 4 | **Build the basic page:** search box, results, and pagination, with the query and page number in the URL. | A user can search and open a result from start to finish. |
| 5 | **Add filters and all page states:** initial, loading, no results, and error with retry. | Each state has a test, and filters are kept in the URL. |
| 6 | **Check quality:** relevance, speed, accessibility, and mobile layout. | Every item in the checklist below passes. |
| 7 | **Release gradually** behind a feature flag, logging errors, response times, and searches with no results. | It is on for everyone, and turning the flag off has been tested. |

Step 4 gives you a working version to try before the remaining work goes in.

## How we will know it is done
- [ ] **Relevance:** the expected item is in the top 5 results for at least 18 of the 20 agreed queries.
- [ ] **Speed:** 95% of API searches respond within 500 ms at expected data size and traffic.
- [ ] **Permissions:** automated tests confirm that restricted items don't appear in results, counts, or filters.
- [ ] **Links:** reloading, sharing a URL, and using the back button all restore the same search.
- [ ] **Difficult input:** empty, very long, special-character, and script-like queries are handled safely.
- [ ] **Failures:** if search is down, the user sees a clear message and can retry.
- [ ] **Accessibility:** the page works by keyboard alone, announces result updates to screen readers, and has no serious automated-check failures.
- [ ] **Mobile:** it works at 360 px wide without sideways scrolling.
- [ ] **Release:** it has been on for all users for 7 days, with fewer than 1% of searches failing.

## Main risks
- **Poor relevance:** test with the real queries in step 2, before building the page.
- **Leaked private data:** apply permissions inside the search query, not by hiding results afterwards.
- **Outdated results:** if we use a separate index, agree on a maximum delay and monitor it.

## Questions for you
1. What are people searching for, and roughly how many items are there?
2. Does this replace an existing search page? If so, we also need redirects and a baseline to compare against.
3. Which codebase and stack will it live in? If you point me to the repo, I can tie each step to specific files.
