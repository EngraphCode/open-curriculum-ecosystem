## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`**

```markdown
---
id: c7e41f0a-5b92-4d36-9f18-2ae06b7d53c4
type: WorkPlan
title: The shelf page shows again which tools are on the shelf
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: The shelf page reads a date correctly in the database's new form and in its old one.
    proofs:
      - kind: test
        shows: for each form of date, a tool on the shelf is shown as on the shelf, and a tool that is out as out
  - id: "#c2"
    text: The website shows each tool as the desk's own list does.
    proofs:
      - kind: measurement
        shows: after the release, the page and the desk's list are compared at the same moment for every tool, and no tool differs
reviews:
  - perspective: Does the change restore what worked before, and stop there, with nothing that a user could not do before?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer, who did none of the work
    moment: after the release, before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    path: src/shelf/page.test.ts
estimate_minutes: 8
---

# The shelf page shows again which tools are on the shelf

The website's page of the shelf will again show which tools are on the shelf and which are out. Since last night it has shown every tool as out, so members stay at home although the tools are there. The company that runs the database has changed the way in which it writes a date, and the page cannot read the new form. The page will learn to read it, and a test will show that it does.

## Job

1. Take one date as the database writes it now, and write the test under "Proof first".
2. In `src/shelf/page.ts`, change only the reading of the date, so that it takes the new form and still takes the old one.
3. Run the new test and the tests that are there already.
4. After the review, open a pull request that holds this change alone.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- Criterion 1 of [Members know before they come](../strategic-plans/before-they-come.md), that a member sees on the website, before leaving home, whether a tool is on the shelf. It was accepted.
- The page was right at noon on 2026-11-18. On 2026-11-19 it shows every tool as out.
- It fails in the same way on the commit that [Members book a tool on the website](../delivery-plans/no-waiting-1.md) started from, so that plan did not break it.
- The new form of date, copied from the database and not from memory.

## Proof first

A test in `src/shelf/page.test.ts` gives the page a tool on the shelf and a tool that is out, once with dates in the old form and once in the new. Before the change, the new form fails and the old one passes.

## Who gains

- Members, who can again see before they leave home whether a tool is there.
- The desk, which need not correct the website for those who ask.

## When it stops

It stops if the test with the new form passes before any change, since the cause is then another one. The Implementer then tells the Coordinator what was seen.

## Settled here

- Both forms are read, because nobody has confirmed that older records were rewritten in the new form.
- Nothing else on the page changes, because this work only restores what was there.
```

No other file changes. `no-waiting-1.md` and `before-they-come.md` stay as they are.

## 2. Who does what next

1. **Coordinator (I), now:** look at `writes` in the files of 08, 09 and 10. If one names `src/shelf/page.ts` or its test, add an edge of `kind: conflict` to the new plan, and have that job finish or hand over the file first. Then stage everything under `.agent/plans/tiers/`, run `pnpm agent-tools:plans`, mend any error, and commit.
2. **The free Implementer:** write `taken_by` (role and own identifier) and `taken_at` (from the clock) in the new plan, then do the job, on a branch from `main`.
3. **The Implementers on 08, 09 and 10:** carry on. Nobody stops.
4. **11 and 12:** neither starts while four agents are running. The fix and its review use the fourth place, and 11 may take it after them, if its own edges allow.
5. **Code Reviewer:** review the fix before its pull request opens, in the place that the Implementer leaves. I then have it merged and released by itself, without waiting for pull request `#B`.
6. **The desk:** until I say that the page is right, tell members who ask that it is wrong, and answer from the desk's list. After the release, compare the page with that list for every tool.
7. **Reviewer who did none of the work:** check both criteria. Only then do I write `closed`, with the time and `as: done`.

## 3. Reasons

1. It is a bug fix: the page worked yesterday at noon and now fails, whatever broke it. It is not maintenance, because the accepted behaviour no longer holds.
2. It is not a fix of `no-waiting-1`: it fails on that plan's starting commit too, so it does not count against that plan's fixes.
3. It restores an accepted criterion of a closed plan. That plan stays closed, and the criterion stays accepted.
4. It is not a thirteenth job: a repair of this size takes no place in a delivery plan, and `no-waiting-1` is full at twelve.
5. Bug fixes come before every initiative, so it goes ahead of 11 and 12.
6. Three agents are at work and the limit is four, so nobody has to yield.
7. Eight minutes is within the ten of one work plan. It needs no new word from the owner, as the plan it restores was agreed.
8. Not known: the `id` was not made by a program (replace it with one from `uuidgen` before the commit if you prefer), and I have not seen `src/` or the job files.
