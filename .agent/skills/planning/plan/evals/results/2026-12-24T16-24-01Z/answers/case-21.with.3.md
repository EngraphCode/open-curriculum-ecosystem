## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page-reads-dates.md`**

```markdown
---
id: 7c41e0b6-93da-4f58-a1c7-5e08d2b96f34
type: WorkPlan
title: The shelf page again shows which tools are on the shelf
number: 13
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
takes_slot_of: 214fa82d-a8c7-49d5-a026-52095248d139
kind: bug fix
criteria:
  - id: "#c1"
    text: Given dates as the database now writes them, the page shows a tool that is on the shelf as on the shelf, and a tool that is out as out.
    proofs:
      - kind: test
        shows: a test with one tool of each sort, its dates copied from the database today, fails before the change and passes after it, and the page's earlier tests still pass
  - id: "#c2"
    text: On the live website, the page says of every tool what the desk's own list says.
    proofs:
      - kind: measurement
        shows: the live page set against the desk's list, tool by tool, at one time after the release, with no difference
reviews:
  - perspective: Does the change restore what worked before, stop there, and let no user do anything new?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: after the release, before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    search: the test file that covers src/shelf/page.ts or, if there is none, a new one beside it
estimate_minutes: 8
---

# The shelf page again shows which tools are on the shelf

The website's page of the shelf will again show which tools are on the shelf and which are out. It now shows every tool as out, so members stay at home when they could come and borrow. The company that runs the database changed the way in which it writes a date, and the page cannot read the new way. One Implementer will teach the page to read it, starting from a test that fails.

## Job

1. Write the test described under Proof first, and see it fail.
2. In `src/shelf/page.ts`, change only how a date from the database is read, until the test passes.
3. Run the page's earlier tests, and see them pass.
4. Report to the Coordinator any other place that reads these dates. Do not change it here.

## Inputs

- The page: `src/shelf/page.ts`, not changed since March.
- What it must do: criterion 1 of [Members know before they come](../strategic-plans/before-they-come.md), that a member sees before leaving home whether a tool is on the shelf. It is accepted.
- That it worked: the page was right at noon on 2026-11-18. The database's way of writing dates changed that night, and on the morning of 2026-11-19 the page shows every tool as out.
- That the break came from outside: the page fails in the same way on the commit from which [Members book a tool on the website](../delivery-plans/no-waiting-1.md) started.

## Proof first

A test gives the page one tool that is on the shelf and one that is out, with dates copied exactly from what the database writes today. It fails before the change, because both tools are shown as out.

## Who gains

Members, who can again see at home whether a tool is there, and the desk, which no longer has to correct the page.

## When it stops

It stops if the dates turn out not to be the cause. The Implementer then tells the Coordinator what was found, and changes nothing more.

## Settled here

- It has a pull request of its own, so that members do not wait for the work on bookings.
- It is the thirteenth work plan counted against the limit of twelve of the plan for bookings. The Coordinator accepts that one warning, and no other work plan is added there.
```

**No other file changes, and none goes away.**
- `no-waiting-1.md` stays as it is. Its `stages` and `pull_requests` list only its own work, and this plan is linked by `takes_slot_of`.
- `before-they-come.md` stays `closed`, with its criterion `accepted: true`.

## 2. Who does what next

1. **Coordinator (me), now:** I check the `writes` of 08, 09 and 10 for `src/shelf/page.ts`. They are not in this copy, so I have not seen them. If one names it, I add a `conflict` edge to the new plan, and that job leaves the file alone until the fix is merged.
2. **Free Implementer, now:**
   - Branch from `main`, not from the bookings branch, and add the file above.
   - Add `taken_by` (`role: Implementer` and your own identifier) and `taken_at` from the clock.
   - Stage `.agent/plans/tiers/` and run `pnpm agent-tools:plans`. Expect one warning, thirteen against twelve. Mend any error, then commit and do the job.
3. **Implementers on 08, 09 and 10:** carry on. With the fix, four are at work, which is the most allowed.
4. **Desk, now:** tell members through your usual channels that the page is wrong today, and to ask you what is in.
5. **Coordinator, while the fix is made:** I hold the step back that the thirteenth plan calls for, and ask whether 11 and 12 are both still needed as written. The fix does not wait for this. 11 and 12 start only after it, as places come free.
6. **Code Reviewer:** review the fix before its pull request opens. It is then merged and released alone, ahead of `#B`.
7. **Desk and a Reviewer who did none of the work:** after the release, set the live page against the desk's list, tool by tool. If nothing differs, the Implementer writes `closed`, with `at` from the clock and `as: done`.

## 3. Reasons

1. It is a bug fix: accepted behaviour worked yesterday and now fails. It is not maintenance, because that needs the accepted behaviour still to hold.
2. It is not a fix of `no-waiting-1`: the page also fails on that plan's starting commit. So it uses none of that plan's two fixes and reruns.
3. It restores the accepted criterion of a closed plan. That plan is not reopened, and the work does not serve bookings.
4. Eight minutes fits one work plan, but it still needs a file, a proof and a review.
5. It takes a slot like all work. One over twelve is a warning and calls for a step back; two over is an error.
6. I remove neither 11 nor 12 to make room, because I have not read them. A bug fix outranks them, so they wait.
7. I wrote the `id` by hand, as I cannot run `uuidgen`. The check will show if its form is wrong.
