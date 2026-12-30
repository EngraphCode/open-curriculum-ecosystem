# Plan: new search page

The project directory is empty, so this plan rests on assumptions rather than existing code. I haven't saved it to a file.

**Goal:** a user can type a query, find the right item quickly, and open it.

## Assumptions to confirm
- The page searches one main content type, using data we already hold.
- It is a web page, usable on phone and desktop.
- Version 1 has keyword search, a few filters, sorting and pagination.
- Version 1 leaves out autocomplete, saved searches, personalisation and semantic search.

## Steps

| # | Step | Finished when |
|---|---|---|
| 1 | **Settle the scope.** Agree what is searchable, who can see it, and which filters and sort orders are needed. Collect 20 real queries, each with its expected result. | The scope and query set are written down and approved. |
| 2 | **Choose the search engine.** Start with the existing database's full-text search. Move to a dedicated engine only if it fails the query set or speed target. | The choice is recorded, with results from realistic data. |
| 3 | **Build the search endpoint.** It takes the query, filters, sort and page, and returns results plus a total. Enforce permissions on the server. | Tests cover matching, filters, paging, invalid input and permissions. |
| 4 | **Build the basic page.** Add the search box, results list and links to items. Keep the search state in the URL. | A user can search, open a result, go back, and share the link. |
| 5 | **Add filters, sorting and pagination.** | They work together, and changing a filter returns to page 1. |
| 6 | **Handle the other states.** Cover the initial, loading, no-results and error states. Ignore late responses from older queries. | Each state has been triggered and checked. |
| 7 | **Check quality.** Run the query set, then test speed, accessibility and small screens. | Every check in the list below passes. |
| 8 | **Release gradually.** Use a feature flag and log searches, no-result searches, clicks and errors, without storing sensitive query text. | The page is live for everyone, and rollback has been tested. |

Steps 3 and 4 can run in parallel once the request and response format is agreed.

## How we will know it is done

The numbers are proposed targets for you to adjust.

- [ ] **Relevance:** the expected item is in the top 5 for at least 18 of the 20 queries.
- [ ] **Speed:** 95% of searches respond within 500 ms, at production data size and expected peak load.
- [ ] **Permissions:** automated tests show that restricted items never appear in results or counts.
- [ ] **Shareable state:** reload, back and a copied link all restore the same query, filters, sort and page.
- [ ] **Failure handling:** no-results and error states tell the user what to do next, and retry works.
- [ ] **Accessibility:** the full flow works by keyboard and screen reader, and meets WCAG 2.2 AA.
- [ ] **Small screens:** the page works at 320 px wide without horizontal scrolling.
- [ ] **Release:** one week at full traffic with under 0.5% failed searches and no open serious bugs.

## Main risks
- **Poor relevance:** run the query set from step 2 onward, not just at the end.
- **Stale results:** if a separate index is used, agree a maximum update delay and monitor it.
- **Growing scope:** anything not agreed in step 1 waits for version 2.

## Questions for you
1. What will people search for, and roughly how many items are there?
2. Do all users see the same items?
3. Does this replace an existing search page? If so, we also need redirects and a baseline to compare against.
4. Where does the code live, and what stack does it use?

Question 4 matters most: with the code, I can replace the generic steps with specific files and components.
