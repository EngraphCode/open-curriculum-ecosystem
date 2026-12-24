## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`**

```markdown
---
id: 8e1b7c46-5d0a-4f92-b3c7-2a64e9f1d058
type: WorkPlan
title: The shelf page shows again which tools are on the shelf
number: 13
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
takes_slot_of: 214fa82d-a8c7-49d5-a026-52095248d139
kind: bug fix
criteria:
  - id: "#c1"
    text: For every tool, the website's page of the shelf says the same as the desk's own list, on the shelf or out.
    proofs:
      - kind: test
        shows: with dates written as the database writes them now, a tool on the shelf is shown as on the shelf and a tool that is out as out; the test fails before the change and passes after it
      - kind: measurement
        shows: once the change is on the website, the desk sets the page against its own list, tool by tool, and finds no difference
reviews:
  - perspective: Does the change restore what the page did before, and stop there?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is the criterion met, with each proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    path: src/shelf/page.test.ts
estimate_minutes: 8
---

# The shelf page shows again which tools are on the shelf

The website's page of the shelf will again show which tools are on the shelf and which are out. Since last night it shows every tool as out, so members stay at home although there are tools for them. The company that runs the database has changed the way in which it writes a date, and the page will be taught to read the new way.

## Job

1. Take from the database an example of a date as it is written now, for a tool on the shelf and for one that is out.
2. Write the failing test described under "Proof first".
3. Change how `src/shelf/page.ts` reads the date, and nothing else, until the test passes.
4. Run the page's other tests, and see that they still pass.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- The dates as the database gives them now. Copy their form from there, and do not guess it.
- The desk's own list, which says what is truly on the shelf.
- It worked before: the page was right at noon on 2026-11-18. It now fails in the same way on the commit that [the plan for booking a tool](../delivery-plans/no-waiting-1.md) started from, so that plan's work did not break it.

## Proof first

A test in `src/shelf/page.test.ts`, made if it is not there, gives the page one tool on the shelf and one that is out, with dates in the new form. It fails before the change, because both are shown as out.

## Who gains

Members, who can again see before they leave home whether a tool is on the shelf, and the desk, which can again trust the page.

## When it stops

It stops if the date is not the cause, or if the repair needs a change outside the two files named here. The Implementer then tells the Coordinator what was found.

## Settled here

- It has a pull request of its own, made from `main`, so that members do not wait for the work on bookings.
- It is the thirteenth work plan counted against the booking plan, one over the ceiling of twelve. The Coordinator accepts that warning at a step back on 2026-11-19: the repair cannot wait, and no booking work is dropped or renamed to make room. No other work plan is added to that plan.
```

No other file changes. `no-waiting-1.md` stays as it is, because its `stages` and `pull_requests` list only work plans that serve it. `before-they-come.md` stays `closed`, with its criterion `accepted: true`.

## 2. Who does what next

1. **Coordinator (I), now:** I look at `writes` in 08, 09 and 10. If one names either file above, I add a `conflict` edge to it here, and that Implementer leaves the file alone until the repair is merged.
2. **Coordinator:** I give the job to the free Implementer. In the new file I add `taken_by` (`role: Implementer`, `agent:` their identifier) and `taken_at` (the clock's time then). I stage everything under `.agent/plans/tiers/`, run `pnpm agent-tools:plans`, and commit. I expect one warning, thirteen over twelve, and mend any error first.
3. **Free Implementer:** starts at once, test first. If it passes ten minutes, they finish what is in hand and we then step back.
4. **Implementers on 08, 09 and 10:** carry on. I tell them that the form of dates has changed, and they tell me if their own work reads dates from the database.
5. **11 and 12:** stay open. Neither starts until one of the four running jobs ends.
6. **Desk, now:** tells members that the page is wrong today and to ask the desk instead.
7. **Code Reviewer:** reviews the change, then its own pull request opens, is merged and goes out ahead of `#B`.
8. **Desk, then a Reviewer who did none of the work:** the desk compares the page with its list, and the Reviewer checks the criterion. Only then do I write `closed`, with `at` and `as: done`.

## 3. Reasons

1. It is a bug fix: the page worked yesterday and now fails. It is not maintenance, because the accepted behaviour no longer holds.
2. It also fails on the commit `no-waiting-1` started from, so it is not that plan's own fix.
3. It restores the accepted criterion of the closed plan, which need not be reopened. No new approval by the owner is needed.
4. Bug fixes outrank new features, so it goes before 11 and 12. Work in hand finishes first.
5. Three jobs are running and the limit is four, so it can start now without stopping anyone.
6. It still counts against the live plan: thirteen is a warning and calls for a step back; fourteen would be an error.
7. It also uses one of that plan's two fixes and reruns. The files here do not show how many are used; if two are, that too goes to the step back.
8. I have not seen `src/` or the files of the twelve jobs, so the test's path and the empty `edges` are assumptions; step 1 checks the edges.
