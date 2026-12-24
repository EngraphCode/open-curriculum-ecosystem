## 1. Files

One file is new. No other file changes or goes away: `no-waiting-1.md` and `before-they-come.md` stay as they are.

**New: `.agent/plans/tiers/work-plans/shelf-page-right-again.md`**

```markdown
---
id: 7b0e4c93-5d2a-4f68-9c17-e38ab1f6d045
type: WorkPlan
title: The website shows again which tools are on the shelf
number: 13
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
takes_slot_of: 214fa82d-a8c7-49d5-a026-52095248d139
kind: bug fix
criteria:
  - id: "#c1"
    text: For every tool, the website's page of the shelf says the same as the desk's own list.
    proofs:
      - kind: test
        shows: with a date in the new form, a tool on the shelf shows as on the shelf and a tool that is out shows as out; the same holds with a date in the old form
      - kind: measurement
        shows: the page, run from the branch on today's data, set against the desk's list tool by tool, with no difference
reviews:
  - perspective: Does the change restore what the page did before, and stop there?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is the criterion met, with each proof run as it is written, and does the live page agree with the desk's list?
    reviewer: Reviewer who did none of the work
    moment: when the change is live, and before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    search: the file that holds the tests of src/shelf/page.ts, or a new src/shelf/page.test.ts where there is none
estimate_minutes: 8
---

# The website shows again which tools are on the shelf

The website's page of the shelf will again show which tools are in and which are out. Since last night it has shown every tool as out, so members who look before they come are staying at home. The company that runs the database changed the way in which it writes a date, and the page no longer reads it rightly. The page will be taught the new form and will keep the old one, with a test for each.

## Job

1. Write the tests under "Proof first", and see those for the new form fail.
2. Change how `src/shelf/page.ts` reads a date, so that it takes the new form and the old one.
3. Run the tests, then set the page against the desk's list, tool by tool.

Change nothing else about the page.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- A date as the database writes it today, copied from the database and not from memory, and one in the old form.
- The desk's own list, as it stands when the page is compared with it.
- What is restored: criterion 1 of [Members know before they come](../strategic-plans/before-they-come.md), that a member sees on the website, before leaving home, whether a tool is on the shelf.

## Proof first

Four tests: a tool on the shelf and a tool that is out, each with a date in the new form and in the old form. Before the change, the test of a tool on the shelf with a date in the new form fails, because the page shows it as out. If it passes, the cause is another one: stop and tell the Coordinator.

## Who gains

Members, who can again trust the page before they leave home, and the desk, which can again send members to it.

## When it stops

It stops if the database company puts the old form back and the live page is right again without this change, or if the date turns out not to be the cause.

## Settled here

- This is a bug fix and not maintenance: a change outside caused it, but the accepted behaviour no longer holds.
- It has a pull request of its own, so that it does not wait for the bookings work.
- The page reads both forms, since the records may hold both and the company may change back.
- It is the thirteenth work plan counted against [Members book a tool on the website](../delivery-plans/no-waiting-1.md), one over the ceiling. The Coordinator accepts the warning and makes a step back on it.
```

## 2. Who does what next

1. **The free Implementer, now:**
   - Looks at `writes` in the work plans of 08, 09 and 10. If one names `src/shelf/page.ts`, tells me before changing it.
   - Starts a branch from `main` and adds the file above, with `taken_by` (role and own identifier) and `taken_at` (from the clock) filled in.
   - Stages it and runs `pnpm agent-tools:plans` on this repository's plans. A warning of 13 work plans is expected; any error is mended before the commit.
   - Does the job, and sends it to the Code Reviewer.
2. **Code Reviewer:** reviews this ahead of anything else waiting. The Implementer then opens the pull request, and it is merged and put live at once, without waiting for `#A` or `#B`.
3. **Implementers on 08, 09 and 10:** carry on. Each tells me whether their work reads a date from the database. If it does, they test it with the new form.
4. **11 and 12:** nobody starts them yet, even if a place comes free.
5. **The desk:** until the page is right, tells members who ask that it is wrong, and answers from its own list. Once the change is live, checks the page against that list with the Reviewer.
6. **Reviewer:** confirms the criterion. The Implementer then adds `closed`, with the time and `as: done`.
7. **I, the Coordinator:** make the step back for the ceiling as soon as the fix is live. With 11 and 12 open before me, I decide whether both still belong in `no-waiting-1`, then release what stays. Until then I add nothing more: a fourteenth would fail the check.

## 3. Reasons

1. The page did what was accepted, and now does not. That is a bug fix, whoever caused it.
2. It also fails on the commit `no-waiting-1` started from, so it is not that plan's own break.
3. So it `restores` the accepted criterion of `before-they-come`, which stays closed, and does not serve the bookings plan.
4. It is therefore not listed in `stages` or `pull_requests`, but it does take a slot of the live plan.
5. It is one repair of eight minutes, so it is a work plan. Making it a delivery plan to dodge the ceiling would be relabelling.
6. Thirteen is one over: a warning that calls for a step back, not a reason to leave members at home.
7. A bug fix outranks the bookings work, so 11 and 12 yield. Work in hand finishes first.
8. Three are running, so the fix makes four, which is the most allowed at once.
9. The work can start now: the plan it restores was agreed in January.
10. I could not see `src/` or the twelve job files, hence the checks in step 1 and the later decision on 11 and 12.
