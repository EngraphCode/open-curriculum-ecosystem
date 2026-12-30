The project directory is empty, so this plan rests on assumptions rather than your code or a spec. The plan is only here in chat; I haven't saved it to a file.

# Plan: new search page

**Goal:** a user can type a query, find the right item, and open it, on desktop or mobile.

**Assumptions to confirm**
- It is a web page at `/search`, searching one main content type.
- It searches existing data, and results respect existing permissions.
- Version 1 has keyword search, a few filters, sorting and pagination.
- **Out of scope:** autocomplete, saved searches, personalisation and semantic search.

## Steps

| # | Step | Finished when |
|---|---|---|
| 1 | **Settle scope.** Choose the searchable fields, filters and default sort. Collect about 20 real queries, each with its expected result. | The scope and query set are agreed in writing. |
| 2 | **Define the API.** Specify `GET /search` with `q`, filters, `sort` and `page`, plus its response and error formats. | Example requests and responses are agreed. |
| 3 | **Build the backend.** Add the index, query, ranking, permission checks and input limits. Start with your database's full-text search, and add a search engine only if it misses the targets below. | API tests pass and the query set meets the relevance target. |
| 4 | **Build a thin page.** Connect the search box to real results that link to their items. | A query works end to end in a test environment. |
| 5 | **Complete the page.** Add filters, sorting, pagination, and loading, empty and error states. Keep the search state in the URL. | Every state can be reached and has a test. |
| 6 | **Harden it.** Check accessibility, mobile layout, load and security. Log searches, zero-result searches and result clicks without storing sensitive query text. | All the checks below pass. |
| 7 | **Release it.** Put it behind a feature flag, starting with internal users, then a small share, then everyone. | It is fully live, and turning the flag off has been tested. |

Once step 2 is agreed, the backend and page can be built in parallel using mock responses.

## How we will know it is done

The numbers are proposed starting points.

- [ ] **Relevance:** the expected result is in the top 5 for at least 18 of the 20 agreed queries.
- [ ] **Speed:** 95% of API responses take under 500 ms at expected peak load with production-sized data.
- [ ] **Permissions:** tests show that users never see restricted items, including in result counts.
- [ ] **Shareable state:** reload, Back and a copied URL all restore the same query, filters, sort and page.
- [ ] **Edge cases:** empty, very long, special-character and no-match queries all show a sensible message.
- [ ] **Failure:** if the API is down, the user sees an error and can retry without losing their query.
- [ ] **Accessibility:** the page works by keyboard and screen reader, with no serious automated WCAG 2.2 AA issues.
- [ ] **Devices:** the main flow works in supported browsers and at 360 px width.
- [ ] **Release:** automated tests pass, monitoring is live, and there are no open critical bugs after one week at full release.

## Main risks

- **Poor relevance:** test the query set in step 3, before polishing the page.
- **Stale results:** agree how soon changes must appear in search, then test that limit.
- **Scope growth:** move new ideas to a version 2 list unless a "done" check depends on them.

## Questions for you

1. What are people searching for, and roughly how many items are there?
2. What stack and data store does the product use?
3. Does this replace an existing search page? If so, we also need redirects and a baseline to compare against.

With those answers, or the path to the right repo, I can replace the assumptions with specific files and tasks.
