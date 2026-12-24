## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page-reads-dates.md`**

```markdown
---
id: 7c1e5b94-3f0a-4d62-9b8e-a2d46f7310c5
type: WorkPlan
title: The website shows again which tools are on the shelf
number: 13
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
takes_slot_of: 214fa82d-a8c7-49d5-a026-52095248d139
kind: bug fix
criteria:
  - id: "#c1"
    text: For every tool, the shelf page shows what the desk's own list says, on the shelf or out.
    proofs:
      - kind: test
        shows: with dates written in the new way and in the old way, a tool that is in shows as on the shelf and a tool that is out shows as out
      - kind: measurement
        shows: the mended page, reading the live database, set against the desk's list for every tool, with no difference
reviews:
  - perspective: Does the page again do what was accepted, with both proofs run as written, and does the change stop there, with nothing new for users and nothing moved to fit a limit?
    reviewer: Code Reviewer, who did none of the work
    moment: before its pull request opens
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    path: src/shelf/page.test.ts
estimate_minutes: 8
---

# The website shows again which tools are on the shelf

The website's page of the shelf will again show which tools are in and which are out. Since last night it shows every tool as out, so members stay at home although tools are there for them. The company that runs the database changed the way in which it writes a date, and the page will be taught to read the new way.

## Job

1. Take one date from the live database, as it is now written, and one as it was written before.
2. Write the test below and see it fail.
3. Change how `src/shelf/page.ts` reads a date, and nothing else, until the test passes.
4. Set the mended page against the desk's list, for every tool. Only read from the live database.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- The database: its company changed how it writes a date in the night before 2026-11-19. The page was right at noon on 2026-11-18.
- The desk's own list of tools, as it stands when the page is compared with it.
- What was accepted: [Members know before they come](../strategic-plans/before-they-come.md), criterion 1, that a member sees before leaving home whether a tool is on the shelf.

## Proof first

A test in `src/shelf/page.test.ts` with four cases: a tool that is in and a tool that is out, each with dates in the old way and in the new. Before the change, the tool that is in, with dates in the new way, shows as out.

## Who gains

Members, who can trust the page before they leave home, and the desk, which no longer has to put it right by telephone.

## When it stops

It stops if the company goes back to the old way of writing dates and the unchanged page is right again for every tool.

## Settled here

- It is a bug fix and not a fix of [Members book a tool on the website](../delivery-plans/no-waiting-1.md): the page fails in the same way on the commit from which that plan started.
- It is the thirteenth work plan counted against that plan, one over its ceiling. The Coordinator accepts the warning and steps back, and takes no job out to hide it.
- It has a branch from `main` and a pull request of its own, so that it waits for none of the bookings work.
```

**No other file changes and none goes away.** `no-waiting-1.md` stays as it is: its `stages` and `pull_requests` list only work that serves it. `before-they-come.md` stays closed, with its criterion accepted.

## 2. Who does what next

1. **The free Implementer, now:**
   - Branch from `main`, and add the file above with your own `taken_by` and `taken_at`.
   - Check the `writes` of 08 to 12. If one names either file in `src/shelf/`, tell me before you edit it.
   - Stage the plan, run `pnpm agent-tools:plans`, and commit. Expect one warning, for thirteen work plans. Mend any error.
   - Do the job. If it passes ten minutes, finish what is in hand and tell me.
2. **Implementers of 08, 09 and 10:** carry on. When your job ends, tell me whether your code reads a date from the database.
3. **The desk, now:** tell members that the page is wrong and that they can ask you what is in. Have your list ready for the comparison.
4. **Code Reviewer:** when the Implementer has finished, run both proofs and review the change before the pull request opens.
5. **I, the Coordinator:**
   - Give out neither 11 nor 12 yet. The fix has the fourth and last place.
   - After the review, see the pull request merged and the page live, and ask the desk to confirm it. Then have `closed` written, with the time and `as: done`.
   - Before 11 starts, step back: are 11 and 12 both still needed, and do the new dates touch 01 to 10? Add nothing more to this plan meanwhile. Count this fix as one of its two fixes and reruns; if two were already used, the step back covers that too.

## 3. Reasons

1. The page did what was accepted, and now does not. That is a bug fix, even though the cause came from outside.
2. It fails on the starting commit too, so `no-waiting-1` did not break it.
3. It therefore restores the accepted criterion of the closed plan. That plan was agreed, so work can start without a new yes.
4. One repair of eight minutes is one work plan. It needs no delivery plan, and the closed plan need not reopen.
5. Bug fixes come before features, so it goes ahead of 11 and 12. Work in hand is not interrupted.
6. Three agents are at work, so a fourth fits the limit of four.
7. It counts against the live plan, which makes thirteen. One over is a warning that calls for a step back; it does not fail the check.
8. Dropping, merging or relabelling a job to get back to twelve would hide that signal.
9. I have not seen the twelve job files or `src/`. The check of `writes` covers the first; the test file's name is my assumption.
