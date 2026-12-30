The repo is empty: no code, spec or design. This plan therefore rests on assumptions, and the numbers marked † are proposed targets to confirm.

# Plan: new search page

**Goal:** A user can type a query on one page, find the right item quickly, and open it.

**Assumptions**
- It is a web page that searches one main type of content we already store.
- Users see only results they have permission to see.
- The first version has keyword search, filters, sorting and paging.
- Autocomplete, saved searches, personalisation and semantic search are out of scope.

## Steps

| # | Step | Finished when |
|---|---|---|
| 1 | **Agree the scope.** Settle the open questions below. Collect about 30 real queries, each with the result it should return. | The scope and query set are written down and approved. |
| 2 | **Design the page.** Cover the start, loading, results, no-results and error states on mobile and desktop. | Every state has an approved design. |
| 3 | **Define the search API.** Specify query, filters, sort and page inputs, the result format, and errors. | The contract is agreed, with example responses. |
| 4 | **Build the index and API.** Start with the existing database's text search. Add a separate search engine only if it misses the relevance or speed targets. Enforce permissions on the server. | API tests pass, including permission tests, and new or edited items become searchable. |
| 5 | **Build a thin working page.** Connect the search box to real results that open the right item. | One real query works end to end in a test environment. |
| 6 | **Complete the page.** Add filters, sorting, paging and all designed states. Keep the search in the URL, and ignore late responses from older queries. | All behaviour checks below pass. |
| 7 | **Tune and harden.** Run the query set, load test, and check accessibility. Log searches, result clicks and no-result searches, with an agreed privacy rule for query text. | The quality targets below are met. |
| 8 | **Release.** Put the page behind a flag, then open it to staff, a small share of users, and everyone. | It is fully live, and rollback has been tested. |

Once step 3 is agreed, steps 4 and 5 can overlap by using the example responses. Step 5 still needs the real API to finish.

## How we will know it is done

**Behaviour**
- [ ] A search returns matching items, and each result opens the right one.
- [ ] Filters, sorting and paging work together.
- [ ] Reloading, sharing the URL or pressing Back restores the same search.
- [ ] Empty queries, no results, very long input, special characters and API failures each show a clear, usable state.
- [ ] A user never sees a restricted item in results, counts or filters.

**Quality**
- [ ] The expected item is in the top 5 for at least 90%† of the query set.
- [ ] 95% of API searches respond within 500 ms† at expected peak load.
- [ ] New and edited items are searchable within 5 minutes†, and deleted items disappear within the same time.
- [ ] The page meets WCAG 2.2 AA and works by keyboard and screen reader.
- [ ] Automated tests cover the main search journey and run in CI.

**Release**
- [ ] The page is live for all users for 7 days† with search errors below 1%† and no open critical bugs.
- [ ] Dashboards and alerts work, and a named person owns them.

## Main risks
- **Poor relevance:** test against the query set from step 4, not just before launch.
- **Leaked restricted content:** filter by permission inside the search query, not in the page.
- **Growing scope:** hold additions until the first version is live.

## Questions to settle first
1. What are users searching, and roughly how many items are there?
2. Does this replace an existing search page? If so, we need its current usage figures and a plan for redirects and removal.
3. What stack and data store will it use?
4. Do different users have access to different content?

**The first and third answers matter most**, because they could change steps 3 and 4. Send me those, or point me to the app's repo, and I can turn this into specific tasks.
