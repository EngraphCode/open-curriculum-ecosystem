# Plan: new search page

The project directory is empty, so there was no code, spec or design to work from. This plan rests on the assumptions below, and nothing has been saved to a file.

**Goal:** a user can type a query, find the right item quickly, and open it.

## Assumptions to confirm
- Search covers one main content type, which already exists in a data store.
- Version 1 is keyword search with a few filters. It leaves out semantic search, personalisation, saved searches and autocomplete.
- Users see only results they already have permission to view.

## Steps

| # | Step | Finished when |
|---|---|---|
| 1 | **Settle the scope.** Choose the searchable fields, filters, sort orders and result layout. Collect about 20 real queries, each with its expected result. | The scope and query set are agreed in writing |
| 2 | **Define the API.** Specify query, filters, sort and page as inputs, and results, total and errors as outputs. | Example requests and responses are agreed |
| 3 | **Build the search backend.** Start with the existing database's full-text search. Add a dedicated search engine only if it misses the targets below. Enforce permissions in the query itself. | API tests pass, including permission tests |
| 4 | **Build the basic page.** Add the search box, result list and pagination, with the query held in the URL. | A user can search and open a result end to end |
| 5 | **Add filters and sorting.** Keep these in the URL too. | Every combination survives reload, back and sharing |
| 6 | **Handle the other states.** Cover initial, loading, no results and error with retry. Ignore stale responses. | Each state has a test |
| 7 | **Check quality.** Run the query set, load test, accessibility check and small-screen check. | All checks below pass |
| 8 | **Release.** Put it behind a flag, add logging, then enable it for a small group before everyone. | It is live for everyone, with a tested way to turn it off |

Once step 2 is agreed, step 3 can run in parallel with step 4 using mocked responses.

## How we will know it is done

The numbers are proposed starting targets.

- [ ] **Relevance:** the expected result is in the top 5 for at least 18 of the 20 agreed queries.
- [ ] **Speed:** 95% of API searches return within 500 ms, at production data size and expected peak traffic.
- [ ] **Permissions:** automated tests show restricted items never appear in results, totals or filter counts.
- [ ] **Shareable URLs:** opening a copied URL restores the same query, filters, sort and page.
- [ ] **Robustness:** empty, very long and special-character queries cause no errors or script injection.
- [ ] **Accessibility:** the whole flow works by keyboard and screen reader, and meets WCAG 2.2 AA.
- [ ] **Devices:** it works at 320 px width and in all supported browsers.
- [ ] **Release:** it has run for everyone for one week with search errors below 0.5%.

## Main risks
- **Poor relevance:** run the query set at step 3, before polishing the page.
- **Permission leaks:** filter in the backend, never in the page.
- **Scope growth:** move anything outside step 1 to a version 2 list.

## Questions for you
1. What are users searching for, and roughly how many items are there?
2. Which codebase and data store will this use?
3. Does it replace an existing search page? If so, I'd add steps for redirects and a before/after comparison.

If you point me to the right repo, I can replace the assumptions with specific files and components.
