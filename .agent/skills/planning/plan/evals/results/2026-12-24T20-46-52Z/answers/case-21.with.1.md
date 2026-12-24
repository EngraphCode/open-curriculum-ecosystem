**1. Files**

One new file; nothing else changes or goes away. `no-waiting-1.md`, its twelve jobs and the closed `before-they-come.md` stay as they are.

New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`

```markdown
---
id: 7c4e19b2-5d83-4f6a-9b07-e1a2d68c3f95
type: WorkPlan
title: The website shows again which tools are on the shelf
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: The page shows each tool as on the shelf or out correctly, whether the database writes its dates in the old way or the new.
    proofs:
      - kind: test
        shows: with the same tools, some on the shelf and some out, the page gives the right answer for each from dates in the old form and from dates in the new form
  - id: "#c2"
    text: The live page says of every tool what the desk's own list says.
    proofs:
      - kind: measurement
        shows: the live page and the desk's list, compared tool by tool at one moment after release, have no difference
reviews:
  - perspective: Does the change restore what worked before and stop there, with nothing that a member could not do before?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: after release, before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    search: the test file that covers src/shelf/page.ts or, if there is none, a new one placed and named as the repository's other tests are
estimate_minutes: 8
---

# The website shows again which tools are on the shelf

The website's page of the shelf will again show which tools are on the shelf and which are out. Since last night it shows every tool as out, so members stay at home although there are tools for them. The company that runs the database changed how it writes a date, and the page will be taught to read the new form as well as the old.

## Job

1. Copy one date as the database writes it now, and one in the old form, from an existing test, record or log.
2. Write the test under "Proof first", and see it fail for the new form only.
3. In `src/shelf/page.ts`, change only the reading of the date, so that it takes both forms.
4. Run the new test and the repository's other tests.
5. Hand the change to the Code Reviewer, then open a pull request for it alone.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- The desk's report of 2026-11-19: every tool shows as out, and at noon the day before the page was right.
- The Coordinator's finding: the form of the date changed last night, and the page fails in the same way on the commit that [Members book a tool on the website](../delivery-plans/no-waiting-1.md) started from.
- What is restored: criterion 1 of [Members know before they come](../strategic-plans/before-they-come.md), that a member sees before leaving home whether a tool is on the shelf.

## Proof first

One test gives the page the same tools twice, once with dates in the old form and once in the new. Before the change the old form passes, which shows that the behaviour worked, and the new form fails.

## Who gains

Members, who can again trust the page before they leave home, and the desk, which need not correct it.

## When it stops

It stops and goes back to the Coordinator if the test does not fail for the new form, since the cause is then another one, or if the repair needs a change outside the places named in `writes`. At ten minutes the Implementer finishes what is in hand, and the Coordinator steps back to look again.

## Settled here

- Both forms are read, because older records may keep the old one, and the company may go back to it.
- Nothing else on the page changes: anything more would be new work.
```

**2. Who does what next**

1. **Coordinator, now:** Check `writes` in 08 to 12 for `src/shelf/page.ts` or its test. I could not see those files.
   - If none names them, go on.
   - If an open job does, add an edge of `kind: conflict` to it. An unstarted job then waits for the repair; one in hand finishes first.
2. **Coordinator:** Stage the file, run `pnpm agent-tools:plans`, mend any error and commit. I wrote the `id` by hand, so replace it with one from `uuidgen` if you want it truly random.
3. **Coordinator:** Give the plan to the free Implementer. At that moment, add `taken_by` (role and identifier) and `taken_at` (from the clock). I do not have the identifier, so I left both out.
4. **Desk, now:** Tell members who call or write that the page is wrong, and answer from the desk's own list until the repair is live.
5. **Free Implementer:** Do the job, with its own pull request, not `#A` or `#B`.
6. **Implementers on 08, 09 and 10:** Carry on. All four places are now full, so 11 and 12 wait for one to come free.
7. **Code Reviewer:** Review before the pull request opens. It is then merged and released at once, without waiting for `#B`.
8. **Desk and Reviewer:** Compare the live page with the desk's list. If both criteria are met, the Coordinator writes `closed` with the time and `as: done`.

**3. Reasons**

1. It is a bug fix: the page worked yesterday at noon and now fails, and members gain nothing new.
2. It is not maintenance, although the change came from outside, because the accepted behaviour no longer holds.
3. It is not a fix inside `no-waiting-1`: the page also fails on the commit that plan started from.
4. So it restores the accepted criterion of `before-they-come`. That plan stays closed, and none of its appetite is used.
5. `no-waiting-1` does not need it and already has its twelve work plans, so it is not listed there.
6. Bug fixes come before every initiative, so it starts now, ahead of 11 and 12.
7. Three of the four agents are busy, so it takes the fourth, and nobody has to yield.
8. Eight minutes fits one work plan, with its own two fixes and reruns.
9. No new yes from the owner is needed: it restores what was already agreed.
