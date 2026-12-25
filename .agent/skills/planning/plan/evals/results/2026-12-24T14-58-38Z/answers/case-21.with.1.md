## 1. Files

One file is new. No other file changes or goes away.

**New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`**

```markdown
---
id: e47b19c3-5d82-4f6a-9b07-c31fa86d2e95
type: WorkPlan
title: The shelf page shows again which tools are on the shelf
number: 13
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
takes_slot_of: 214fa82d-a8c7-49d5-a026-52095248d139
kind: bug fix
criteria:
  - id: "#c1"
    text: For every tool, the shelf page of the website shows the same state, in or out, as the desk's own list.
    proofs:
      - kind: test
        shows: with a date in the new form, a tool on the shelf shows as in and a tool on loan as out; the test fails before the change and passes after it
      - kind: measurement
        shows: once the change is on the website, the page and the desk's list set side by side, tool by tool, with no difference
reviews:
  - perspective: Does the change restore what was accepted and stop there, so that no user can do anything new?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is the criterion met, with each proof run as it is written?
    reviewer: Reviewer, who did none of the work
    moment: when the change is on the website, before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    search: the test file for src/shelf/page.ts, where the repository keeps its tests, or a new one there
estimate_minutes: 8
---

# The shelf page shows again which tools are on the shelf

The website's shelf page will again show which tools are on the shelf and which are out. Since last night it shows every tool as out, so members stay at home when the tool they want is there. The company that runs the database changed the way in which it writes a date, and the page will be taught to read the new form.

## Job

1. Take one real date from the database, as it is written now, and confirm that the page misreads it.
2. Write the test under "Proof first" and see it fail.
3. Change how `src/shelf/page.ts` reads a date, and nothing else, until the test passes.
4. Once the change is on the website, compare the page with the desk's list.

## Inputs

- `src/shelf/page.ts`, not changed since March.
- The accepted behaviour: criterion 1 of [Members know before they come](../strategic-plans/before-they-come.md), that a member sees before leaving home whether a tool is on the shelf.
- The page was right at noon on 2026-11-18. The form of the dates changed that night.
- The page fails in the same way on the commit that [Members book a tool on the website](../delivery-plans/no-waiting-1.md) started from, so that plan did not break it.

## Proof first

A test of the page with one tool on the shelf and one on loan, their dates in the new form. It also has a pair with dates in the old form.

## Who gains

Members, who can trust the page before they leave home, and the desk, which no longer has to correct it.

## When it stops

It stops if step 1 shows that the date is not the cause: the Coordinator then looks again. Passing ten minutes does not stop it, but is a step back.

## Settled here

- The page reads both forms of date, since older records may still hold the old one.
- Other code that misreads the new dates is reported to the Coordinator and not mended here.
- This is the thirteenth work plan counted against a ceiling of twelve. The Coordinator accepts that one warning, because members are misled now. No work plan is dropped or moved to hide it, and no other is added.
```

## 2. Who does what next

1. **The free Implementer, now:**
   - Creates the file on a new branch from `main`, adding `taken_by` (their role and identifier) and `taken_at` (from the clock).
   - Checks that no open work plan (08 to 12) names `src/shelf/page.ts` under `writes`. If one does, tells me before changing code.
   - Stages `.agent/plans/tiers/` and runs `pnpm agent-tools:plans`. One warning, for the thirteenth work plan, is expected. Any error is mended before the commit.
   - Does the job.
2. **The Implementers on 08, 09 and 10** carry on. If their work reads dates from the database, they check it against the new form and tell me what they find.
3. **Nobody starts 11 or 12** until the bug fix or one of 08 to 10 has ended, since four agents are then at work.
4. **The Code Reviewer** reads the change as soon as it is ready. It then goes out in a pull request of its own, ahead of #B and not inside it.
5. **The desk** tells members who ask that the page is wrong today and answers from its own list. Once the fix is on the website, the desk helps to compare the two.
6. **The Reviewer** checks the criterion and both proofs. Only then does the Implementer add `closed`, with the time and `as: done`.
7. **I, the Coordinator,** make the step back that the ceiling calls for when the fix ends: are 11 and 12 both still needed? A fourteenth work plan would be an error, so I admit none.

## 3. Reasons

1. The page's behaviour was accepted (`accepted: true`) and is now broken, so this is a bug fix, whatever broke it. It is not maintenance, which applies while the behaviour still holds.
2. It also fails on the commit that `no-waiting-1` started from, so it is not that plan's own fix.
3. It therefore restores criterion 1 of `before-they-come`, which stays closed: a bug fix may point to a closed plan.
4. Eight minutes for one Implementer is one work plan, not a delivery plan.
5. It takes a slot of `no-waiting-1` but does not serve it, so it is not in that plan's `stages` or `pull_requests`.
6. Bug fixes outrank new work. Three agents are running and four are allowed, so it starts now and nobody is interrupted.
7. Thirteen is one over the ceiling: a warning that calls for a step back, not an error.
8. I have not seen 11 and 12, so removing one to make room could lose work that the bookings need.
