## 1. Files

All paths are under `.agent/plans/tiers/`.

**New: `work-plans/shelf-page-dates.md`**

```markdown
---
id: b7c1e0d4-5a3f-4e26-9d18-3f60a2c97b51
type: WorkPlan
title: The shelf page shows again which tools are in
number: 13
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
takes_slot_of: 214fa82d-a8c7-49d5-a026-52095248d139
kind: bug fix
criteria:
  - id: "#c1"
    text: The shelf page reads a date correctly in the form that the database writes now and in the form that it wrote before.
    proofs:
      - kind: test
        shows: with a date in each form, a tool that is in shows as in, and a tool that is out shows as out
  - id: "#c2"
    text: For every tool, the shelf page says the same as the desk's own list.
    proofs:
      - kind: measurement
        shows: the page, run from the branch on the live data, set beside the desk's list of the same moment, with no tool that differs
reviews:
  - perspective: Does the change restore what the page did before, and stop there?
    reviewer: Code Reviewer
    moment: before its pull request opens
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    path: src/shelf/page.test.ts
estimate_minutes: 8
---

# The shelf page shows again which tools are in

The website's page of the shelf will again show which tools are in and which are out. Since last night it shows every tool as out, so members stay at home although the tools are there. The company that runs the database changed the way in which it writes a date, and the page cannot read the new form. The page will learn to read it, with a test written first.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/shelf/page.ts`, make the reading of dates accept the new form as well as the old one. Change nothing else.
3. See the test pass, with the tests that were there before.
4. Run the page from the branch, only reading the live data, and set it beside the desk's list.
5. After the review, open a pull request that carries this change alone.

## Inputs

- `src/shelf/page.ts`, which nobody has touched since March.
- One date as the live database writes it now, and one as it wrote it before last night, from the page's older tests or a record kept from before. Copy both exactly, and no member's details.
- The desk's own list, as it stands when the page is compared with it.
- The fault is also there on the commit that [the booking plan](../delivery-plans/no-waiting-1.md) started from, so that plan did not cause it.

## Proof first

A test in `src/shelf/page.test.ts` gives the page a tool that is in and a tool that is out, with dates in each form. Before the change it fails on the new form, because the tool that is in shows as out.

## Who gains

Members, who see before they leave home whether a tool is on the shelf. The desk, which no longer has to put the page right by word of mouth.

## When it stops

It stops if the database company puts the old form back before the pull request is merged, or if the cause proves not to be the form of the date.

## Settled here

- The page reads both forms, because the company may put the old one back.
- The change has a pull request of its own, so that it does not wait for the booking work.
```

**New: `delivery-plans/no-waiting-2.md`**

```markdown
---
id: e29f4b86-0d7c-4c51-a3b5-71d8f6045c2a
type: DeliveryPlan
title: Booking on the website gets its last part
state: named
place: 2
serves: 6ff0d92e-227d-4b14-ad49-2b033b730a20
advances:
  - "6ff0d92e-227d-4b14-ad49-2b033b730a20#c1"
---

# Booking on the website gets its last part

The last part of booking on the website will be built after the rest of it is in use. It gave up its place in the first booking plan to an urgent repair of the page that shows which tools are in. It matters because booking is meant to shorten the wait at the desk. It will be done from the work plan already written for it, once the first booking plan has ended.

## Intent

Takes on [the one work plan](../work-plans/no-waiting-2-01.md) moved here from [the first booking plan](no-waiting-1.md). Leaves everything else about bookings to that plan.
```

**Renamed: `work-plans/no-waiting-1-12.md` goes away and becomes `work-plans/no-waiting-2-01.md`.** Its text stays, except for these lines:

```yaml
number: 1
serves: e29f4b86-0d7c-4c51-a3b5-71d8f6045c2a
```

This entry is added to its `edges` (if that reads `edges: []`, it becomes `edges:` with this entry):

```yaml
  - kind: ordering
    plan: 214fa82d-a8c7-49d5-a026-52095248d139
    result: the first booking plan has ended
```

**Changed: `delivery-plans/no-waiting-1.md`**

The line `6b8de320-374f-4010-aca5-9b56be899294` goes from `stages` and from pull request `#B`. They then end:

```yaml
    - 7dbd0bb7-39c0-4b88-a420-b4f3b4974b1d
pull_requests:
```
```yaml
      - 7dbd0bb7-39c0-4b88-a420-b4f3b4974b1d
edges: []
```

At the end of the page, this is added:

```markdown
## Settled here

- On 2026-11-19 work plan 12 moved to [the next booking plan](no-waiting-2.md). [The repair of the shelf page](../work-plans/shelf-page-dates.md) took its place, because this plan was at its limit of twelve and a bug fix comes before new work.
```

`before-they-come.md` does not change: it stays closed, and its criterion stays accepted.

## 2. Who does what next

1. **Coordinator (me), now:** I write the repair's file and give it to the free Implementer. I tell the desk that the page is wrong, that a repair has begun, and that members who ask should be answered from the desk's list.
2. **Free Implementer, at once:** writes `taken_by` and `taken_at` in the file, then does the job. This does not wait for step 4.
3. **Implementers on 08, 09 and 10:** carry on. Each tells me if their work changes `src/shelf/page.ts` or reads dates from the database. Any break their own work has from the new form is theirs to put right.
4. **Coordinator, meanwhile:** I open 12, whose text I have not seen here, and check three things:
   - its `id` is `6b8de320…`
   - nobody has taken it, and no other job has an edge to it
   - `no-waiting-1` can meet both its criteria without it

   If the last two do not hold, 11 moves in the same way instead. If neither can move, both stay, `no-waiting-2.md` is not made, and I hold a step back on the thirteenth job while the repair goes on. Then I stage all the plan changes together, run `pnpm agent-tools:plans`, mend any error and commit.
5. **Code Reviewer:** reviews the repair when its Implementer has finished, so that no more than four agents run at once. The pull request then opens, and is merged and released ahead of `#A` and `#B`.
6. **Desk, after the release:** compares the live page with its list and tells members. I then write `closed` in the repair's file.
7. **Job 11:** starts only when the repair has ended and one of the four places is free.

## 3. Reasons

1. The page did what was accepted, and now does not. That is a bug fix, even though the cause came from outside.
2. It also fails on the commit that `no-waiting-1` started from, so it is not that plan's own break.
3. It therefore restores criterion 1 of `before-they-come`, that a member sees before leaving home whether a tool is in. It does not serve the booking plan.
4. One repair of eight minutes is one work plan. It needs no delivery plan, and the closed plan is not reopened.
5. A bug fix outranks new work, so it starts now. Three agents are at work, so the fourth place is free and nobody is interrupted.
6. It still counts against the live plan's limit of twelve, where closed jobs count too. So a job not yet started must give up its place.
7. I chose 12 because it is listed last and is not started. Moving the file keeps its text.
8. The repair is number 13 because a number is a name and is not used again.
