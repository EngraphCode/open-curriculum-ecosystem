## 1. Files

One file is new. No other file changes or goes away, including `no-waiting-1.md` and the closed `before-they-come.md`.

**New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`**

```markdown
---
id: 7c1e4b92-3d5f-4a86-9b07-e2f84d61a3c5
type: WorkPlan
title: The website's shelf page shows again which tools are in
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: The shelf page shows each tool as in or out, as the desk's own list has it.
    proofs:
      - kind: test
        shows: with dates as the database writes them now, a tool that is in shows as in and one that is out shows as out; the test fails before the change and passes after it
      - kind: measurement
        shows: on the live page, once the change is released, every tool agrees with the desk's list taken at the same time
reviews:
  - perspective: Does the change restore what worked on 18 November, and stop there, with nothing that members could not do before?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is the criterion met, with each proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: after the release, before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    path: src/shelf/page.test.ts
estimate_minutes: 8
---

# The website's shelf page shows again which tools are in

The website's shelf page will again show which tools are in and which are out. Since last night it shows every tool as out, so members stay at home when they could come and borrow. The company that runs the database has changed the way in which it writes a date, and the page cannot read the new way. The page will be taught to read it, with a test that fails first, and then compared with the desk's list.

## Job

1. Take from the database, reading only, samples of its dates, from loans made before last night and since.
2. Write the test under "Proof first" and see it fail.
3. Change how `src/shelf/page.ts` reads a date, so that it reads every form found in the samples. Change nothing else.
4. Run the new test and those that the page already has.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- The accepted criterion in [Members know before they come](../strategic-plans/before-they-come.md), that a member sees before leaving home whether a tool is on the shelf.
- The desk's report of 2026-11-19: the page was right at noon on 18 November, and now shows every tool as out.
- The cause: during that night the database company changed how it writes a date.
- The page fails in the same way on the commit from which [Members book a tool on the website](../delivery-plans/no-waiting-1.md) started, so that work did not break it.

## Proof first

A test in `src/shelf/page.test.ts`, made if it is not there, with dates copied from the samples and no member's details. It has one tool that is in and one that is out. Before the change it fails, because the tool that is in shows as out.

## Who gains

- Members, who can trust the page again before they leave home.
- The desk, which no longer has to correct what the page says.

## When it stops

It stops if the samples show that the dates are not the cause, or if the repair needs a change outside the two files named above. The Implementer then tells the Coordinator, who decides what to do next.

## Settled here

- This plan stands by itself, with its own pull request, so that the repair can be released without waiting for the bookings.
```

## 2. Who does what next

1. **Coordinator (me), now:** I look at `writes` in 08, 09 and 10. If one names either file above, I add a `conflict` edge, and that job yields the file when its work in hand ends.
2. **The free Implementer, now:** on a new branch from `main`, save the file and add the lines below, with your own identifier and the clock's time. Stage everything under `.agent/plans/tiers/`, run `pnpm agent-tools:plans`, mend any error and commit. Then do the job.
   ```yaml
   taken_by:
     role: Implementer
     agent: "<your identifier>"
   taken_at: <the time now, with its zone>
   ```
3. **Implementers on 08, 09 and 10:** carry on. Nobody is stopped.
4. **11 and 12:** neither starts while four agents are at work. As each place comes free, the next may start if its own edges allow.
5. **The desk, now:** tell members by the usual means that the page is wrong today, and that they can ask the desk whether a tool is in.
6. **Code Reviewer:** review the change when the Implementer has finished, in the place that this frees. The Implementer then opens the pull request for this repair alone, and it is merged and released ahead of pull request `#B`.
7. **A Reviewer who did none of the work, with the desk:** after the release, compare the live page with the desk's list. Only if all agree do I add `closed`, with `at` and `as: done`.

## 3. Reasons

1. It is a bug fix: the page worked yesterday at noon and now fails, and members gain nothing new.
2. It is not maintenance, though the cause came from outside, because the accepted behaviour no longer holds.
3. It is not a fix within `no-waiting-1`, because the page also fails on the commit that plan started from.
4. So it restores the accepted criterion of the closed plan, which stays closed. It needs no new approval.
5. It takes no place in `no-waiting-1`, which already has its twelve, and none of that plan's two fixes and reruns.
6. Bug fixes come before every initiative, so it goes ahead of 11 and 12.
7. Three agents are at work and four are allowed, so it starts now and nobody has to yield.
8. Eight minutes is within the ten that a work plan may take, so one work plan is enough.
9. I have not seen the code or jobs 08 to 12: the test file's path is my assumption, and step 1 checks for a clash.
10. I wrote the `id` by hand, as I can run nothing. If the check refuses it, use one from `uuidgen`.
