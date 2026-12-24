## 1. Files

One file is new: `.agent/plans/tiers/work-plans/shelf-page-dates.md`. No other plan file changes, `no-waiting-1.md` included.

```markdown
---
id: b7e41c92-5d3a-4f68-9c07-2ae85f61d3b4
type: WorkPlan
title: The website shows again which tools are on the shelf
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: The page shows each tool as on the shelf or out, as the database has it, whether a date is in the old form or the new one.
    proofs:
      - kind: test
        shows: In each of the two forms, a tool on the shelf is shown as on the shelf and a tool that is out is shown as out.
  - id: "#c2"
    text: The page that members see agrees with the desk's own list.
    proofs:
      - kind: measurement
        shows: Once the repair is on the website, the page and the desk's list, taken at the same time, agree for every tool.
reviews:
  - perspective: Does the change restore what the page did at noon on 2026-11-18, and stop there, with nothing that a user could not do before?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: when the repair is on the website, before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    path: src/shelf/page.test.ts
estimate_minutes: 8
---

# The website shows again which tools are on the shelf

The website's page of the shelf will show again which tools are on the shelf and which are out. Since last night it shows every tool as out, so members stay at home when the tool they want is there. The company that runs the database changed the way in which it writes a date, and the page cannot read the new form. The page will be taught to read it, and a test will hold both forms.

## Job

1. Write the test under "Proof first", and see it fail for the new form.
2. In `src/shelf/page.ts`, read a date in the new form as well as in the old one. Change nothing else that the page does.
3. See the test pass, with the tests that were there before.
4. Ask for the Code Reviewer's review, then open a pull request that carries this work alone.
5. Once it is merged and on the website, compare the page with the desk's list, tool by tool.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- One date in the new form, copied from the database as it is now, and one in the old form, from before last night.
- The proof that this is a bug fix: the page was right at noon on 2026-11-18 and is wrong on 2026-11-19. It fails in the same way on the commit that [Members book a tool on the website](../delivery-plans/no-waiting-1.md) started from, so that work did not break it.
- The criterion restored, that a member sees before leaving home whether a tool is on the shelf, in [Members know before they come](../strategic-plans/before-they-come.md).

## Proof first

A test in `src/shelf/page.test.ts`, added to the file if it exists. It gives the page one tool on the shelf and one that is out, with dates in the old form, then the same two with dates in the new form. Before the repair, the new form fails and the old one passes.

## Who gains

- Members, who see before they leave home whether a tool is there.
- The desk, which no longer has to put right what the page says.

## When it stops

It ends early if the company goes back to the old form and the page is right again without the repair.

## Settled here

- The page reads both forms, because records from before last night may still hold the old one, and the company may go back to it.
- Other code that reads dates is left alone. If any fails too, the Implementer tells the Coordinator, who decides where that work goes.
```

When the Implementer takes the job, these lines go in after `estimate_minutes`, with the real values (I was not given the agent's identifier):

```yaml
taken_by:
  role: Implementer
  agent: <the Implementer's own identifier>
taken_at: <the time read from the clock then>
```

## 2. Who does what next

1. **I, the Coordinator, now:** compare `writes` in jobs 08, 09 and 10 with the two paths above. If one names either path, I add a `conflict` edge and settle with its Implementer who goes first. Otherwise nothing waits.
2. **The free Implementer, now:** makes a branch from `main`, adds the file with the `taken_by` lines, stages it, runs `pnpm agent-tools:plans`, mends any error and commits. They then do the job.
3. **Implementers on 08, 09 and 10:** carry on. I tell them that the form of dates has changed, and they tell me if it touches their work.
4. **Jobs 11 and 12:** neither starts until one of the four agents at work has ended.
5. **The desk, now:** tells members who ask that the page is wrong, and checks the shelf for them. It tells members by any other channel it has.
6. **Code Reviewer:** reviews before the pull request opens. It is separate from `#A` and `#B`, and merges without waiting for them.
7. **After it is on the website:** the Implementer compares the page with the desk's list, and the Reviewer checks both criteria. Only then is `closed` written, with the clock's time and `as: done`. I make the step back, and the desk tells members that the page is right.

## 3. Reasons

1. The page worked yesterday and now fails, so this is a bug fix. The outside change is its cause, but the accepted behaviour no longer holds, so it is not maintenance.
2. It also fails on the commit `no-waiting-1` started from, so it is not that plan's own break and uses none of its fixes.
3. It restores an accepted criterion of `before-they-come`. That plan stays closed: a later break is a bug, not unfinished work.
4. `no-waiting-1` already has twelve jobs, its ceiling. The repair would not belong there even if it had room.
5. At eight minutes, it is one work plan. It needs no delivery plan and no new word from the owner, as the plan it restores was agreed in January.
6. Bug fixes come before every initiative, so it starts now, ahead of 11 and 12.
7. Three agents are at work and the limit is four, so there is room and nobody has to stop.
8. Its own pull request lets members have the page back without waiting for the bookings.
