## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`**

```markdown
---
id: 8e1f6b27-4c3d-4a95-b7d2-5f09c6ea318b
type: WorkPlan
title: The website shows again which tools are on the shelf
number: 13
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
takes_slot_of: 214fa82d-a8c7-49d5-a026-52095248d139
kind: bug fix
criteria:
  - id: "#c1"
    text: For every tool, the website's page of the shelf says what the desk's own list says.
    proofs:
      - kind: test
        shows: with dates in the new form and in the old one, a tool on the shelf is shown as on the shelf, and a tool that is out as out
      - kind: measurement
        shows: once the repair is on the website, the page set beside the desk's list, tool by tool, with no difference
reviews:
  - perspective: Does the change bring back what the page did before, and nothing more?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is the criterion met, with both proofs run as they are written?
    reviewer: Reviewer
    moment: after the repair is on the website, and before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    search: the test file for src/shelf/page.ts, where the repository keeps such tests, or a new one there
estimate_minutes: 8
---

# The website shows again which tools are on the shelf

The website's page of the shelf will again show which tools are in and which are out. Since last night it has shown every tool as out, so members stay at home although the tools are there. The company that runs our database has changed the way in which it writes a date, and the page misreads the new form. The page will be taught to read it, with a test that fails first, and will then be compared with the desk's list.

## Job

1. Take one real date in the new form from the database, by reading only, and one in the old form from before last night.
2. Write the test under "Proof first", and see it fail for the new form.
3. Change how `src/shelf/page.ts` reads a date, so that it reads both forms. Change nothing else that the page does.
4. Run the new test and the tests that were there before.
5. After the Code Reviewer's review, open a pull request that carries this repair alone.
6. When it is merged and on the website, set the page beside the desk's list, tool by tool.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- The promise that is broken: criterion 1 of [Members know before they come](../strategic-plans/before-they-come.md), that a member sees on the website, before leaving home, whether a tool is on the shelf. It is accepted.
- What the Coordinator found: the page was right at noon on 2026-11-18. The database company changed the form of its dates that night. The page fails in the same way on the commit that [Members book a tool on the website](../delivery-plans/no-waiting-1.md) started from.
- The desk's own list, for the comparison.

## Proof first

A test gives the page four tools: one on the shelf and one out, each with dates in the new form and in the old. Before the repair, the tool on the shelf with new dates is shown as out, and the test fails. After it, all four are shown rightly.

## Who gains

Members, who can again trust the page before they leave home, and the desk, which no longer has to put it right for them.

## When it stops

It stops if the cause is not the form of the date, or if the repair needs a change outside the places in `writes`. The Implementer then tells the Coordinator what was found, and changes nothing more.

## Settled here

- The page reads both forms, because records from before last night may still have the old one, and the company may go back to it.
- The repair has a pull request of its own, so that it does not wait for the work on bookings.
- This is the thirteenth work plan counted against a limit of twelve. The Coordinator accepts that warning, because the break came from outside and members are losing by it now. No other work plan is added there.
```

No other file changes. `no-waiting-1.md` stays as it is: its `stages` and `pull_requests` list only work plans that serve it, and this one does not. `before-they-come.md` stays `closed`, with its criterion `accepted: true`.

## 2. Who does what next

1. **The free Implementer, now:**
   - Looks at `writes` in the files of 08, 09 and 10. If one names `src/shelf/page.ts` or its test, stops and tells me before changing code.
   - Otherwise saves the file above, adding `taken_by` (role and own identifier) and `taken_at` (from the clock).
   - Stages everything under `.agent/plans/tiers/`, runs `pnpm agent-tools:plans`, and commits. One warning is expected, 13 work plans over the limit of 12. Any error is mended first.
   - Does the job on a branch from `main`, not on the bookings branch.
2. **The Implementers of 08, 09 and 10** carry on. Each checks whether their own work reads dates from the database, and tells me if so. They do not touch the shelf page.
3. **The Code Reviewer** takes the repair as soon as its tests pass, ahead of other reviews. The pull request is then opened and merged without waiting for `#B`.
4. **The desk** tells members who ask that the page is wrong, and answers from its own list. Once the repair is on the website, it goes through the page with the Implementer.
5. **A Reviewer who did none of the work** confirms the criterion. The Implementer then writes `closed`, with the time and `as: done`.
6. **I, the Coordinator,** let nobody start 11 or 12 until the repair has closed. I then make the step back that the thirteenth work plan calls for: I read 11 and 12, and decide whether both stay or one moves to the next delivery plan. Nothing more is added to `no-waiting-1`.

## 3. Reasons

1. It is a bug fix: accepted behaviour worked yesterday and fails today. It is not maintenance, because the behaviour no longer holds.
2. It is not a fix of `no-waiting-1`, because the page also fails on that plan's starting commit.
3. So it restores the accepted criterion of the closed plan. That plan is not reopened, and no new delivery plan is needed for one repair of eight minutes.
4. It still takes a slot of the live plan, as all upkeep does. Leaving that out, or hiding the repair inside 11 or 12, would dodge the limit.
5. Thirteen is a warning and calls for a step back; fourteen would be an error. The warning does not justify leaving members misled.
6. Three Implementers are at work and four may be, so nobody has to be interrupted.
7. Bug fixes outrank new work, so 11 and 12 are what waits.
8. I have not moved 11 or 12 now, because their files are not here and I would be deciding unread.
