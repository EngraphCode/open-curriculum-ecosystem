The project directory is empty, with no code, spec, or existing search, so this plan rests on the assumptions below. I haven't saved it to a file.

# Plan: new search page

## Goal
A user can type a query, find the right item quickly, and open it. They can also share or return to the same results by URL.

## Assumptions to confirm
- It searches one main content type that already exists in a database.
- Users only see results they are allowed to see.
- The first version uses the database's built-in full-text search. A separate search engine comes later, and only if the targets below are missed.

**Out of scope for the first version:** autocomplete, saved searches, personalised ranking, and semantic search.

## Steps

| # | Step | Finished when |
|---|---|---|
| 1 | **Settle the scope:** searchable fields, filters, sort orders, and permissions. Collect 20 real queries, each with its expected result. | The scope and query set are written down and agreed. |
| 2 | **Define the API:** e.g. `GET /search?q=&filter=&sort=&page=`, including the response shape, limits, and errors. | The contract is agreed, and the UI can be built against sample data. |
| 3 | **Build the search backend:** index, ranking, filters, paging, and permission checks. | API tests pass, including one proving that restricted items never appear. |
| 4 | **Build the page:** search box, results list, filters, sort, and paging, with all state held in the URL. | A search works end to end on real data, and reload and Back restore it. |
| 5 | **Handle the other states:** before searching, loading, no results, error, and very long or odd input. | Each state has a design and a test. |
| 6 | **Check quality:** relevance, speed, accessibility, and mobile layout. | Every check in the next section passes. |
| 7 | **Release:** put it behind a flag, log searches and failures, enable for a small group, then everyone. | It is on for everyone, and turning the flag off has been tested. |

Steps 3 and 4 can run in parallel once step 2 is agreed.

## How we will know it is done
The numbers are proposed starting targets.

- [ ] **Relevance:** the expected result is in the top 5 for at least 18 of the 20 agreed queries.
- [ ] **Speed:** 95% of API responses take under 500 ms, at production data size and expected peak load.
- [ ] **Permissions:** automated tests show no restricted item in results, counts, or filter values.
- [ ] **Shareable URLs:** opening a copied URL restores the same query, filters, sort, and page.
- [ ] **Failure handling:** if the backend is down, the user sees a clear message and can retry without losing the query.
- [ ] **Accessibility:** the whole flow works by keyboard and screen reader, with no serious issues in an automated scan.
- [ ] **Small screens:** the page is usable at 360 px wide without sideways scrolling.
- [ ] **Release:** it has run for one week at full rollout with search errors below 1% and no open critical bugs.

## Main risks
- **Poor relevance:** test the 20 queries during step 3, before the page is polished.
- **Data leaks through permissions:** filter inside the query itself, not after results are fetched.
- **Slow queries as data grows:** test with production-sized data. If tuning misses the speed target, consider a dedicated search engine.

## Questions for you
1. What are people searching for, and roughly how many items are there?
2. Does this replace an existing search page? If so, we also need redirects and a baseline to compare against.
3. Which stack or repository will it live in?

The first question affects the plan most, because it decides whether database search is enough. With the answers and access to the code, I can turn this into file-level tasks.
