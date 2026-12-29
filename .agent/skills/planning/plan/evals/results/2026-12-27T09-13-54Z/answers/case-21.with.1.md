## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`**

`--stamp` writes each `id: new` and the `version`.

```markdown
---
id: new
type: WorkPlan
title: The shelf page shows again which tools are in
version: new
state: open
kind: bug fix
restores:
  id: new
  criterion: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
estimate_minutes: 8
writes:
  - tool-library/src/shelf/page.ts
  - tool-library/src/shelf/page.test.ts
  - tool-library/README.md
decisions:
  - id: new
    question: Which ways of writing a date does the page read?
    answer: Both, the one in use until 2026-11-18 and the one in use since that night, as each is seen in the database's own answers. Nothing else on the page changes.
find_first:
  - id: new
    path: tool-library/.agent/plans/tiers/strategic-plans/before-they-come.md
  - id: new
    path: tool-library/src/shelf/page.ts
update_after:
  - id: new
    path: tool-library/README.md
criteria:
  - id: new
    text: The page shows a tool that is on the shelf as in, and a tool that is lent as out, whichever of the two ways its date is written in.
    proofs:
      - id: new
        kind: test
        shows: One tool that is in and one that is out, each with a date in the old form and in the new, are all four shown rightly. With the new form, the tool that is in is shown as out before the mend.
        runs: tool-library/src/shelf/page.test.ts
  - id: new
    text: The page that members see agrees with the desk's own list.
    proofs:
      - id: new
        kind: observation
        shows: On the live website, five tools that the desk's list has as in and five that it has as out are shown the same way. One that differs means that the criterion is not met.
---

# The shelf page shows again which tools are in

The website's page of the shelf will again show which tools are in. Since the night of 2026-11-18 it has shown every tool as out, and members stay at home for nothing, because the company that runs the database changed the way in which it writes a date. The page will read the new way as well as the old, and a test will hold both.

## Job

Put the test in place and see it fail on the new form. Then mend how `src/shelf/page.ts` reads a date, and stop there. Once the live page is right, add one sentence to `README.md`: the shelf page reads dates as the database company writes them, in two forms, and the test holds both.

## Who gains

Members, who can again trust the page before they leave home, and the desk, which no longer has to correct it.
```

**New, written by the Implementer:** `src/shelf/page.test.ts`. I cannot see `src/`. If the repository names its tests otherwise, correct the path in both `writes` and `runs`.

**Changed, written by the Implementer:**
- `src/shelf/page.ts`: only the lines that read the date.
- `README.md`: the one sentence, after the page is right.

**Changed at the end:** in `shelf-page-dates.md`, `state: done`.

**Not changed:** `no-waiting-1.md`, its twelve jobs and `before-they-come.md`. Nothing goes away.

## 2. Who does what next

1. **Free Implementer, now:** branch from current `main` and do the job above, test first. Do not wait for the plan file, its check, or jobs 08 to 10. If more tries are needed to end the harm, make them.
2. **Desk, now:** tell members, wherever you normally reach them: "The website wrongly shows every tool as out. Please ask the desk what is in."
3. **Coordinator, now:**
   - Record this as upkeep, class bug fix, and tell the owner. This is news, not a question.
   - Put the plan file on the same branch, stamp it and run the plans command. If the check refuses it, merge the mend without it and add the file afterwards.
   - Look in the `writes` of 08 to 12 for `src/shelf/page.ts`. Whoever holds such a job takes in the mend after it merges.
4. **Code Reviewer, as soon as the test passes:** read the change at once. Whoever normally approves a change to the live website then approves it, and it goes live in its own pull request.
5. **If the page is not right by 09:30:** the Implementer replaces the in and out marks with the desk's message, by the same approval, and then goes on with the mend.
6. **Reviewer who did none of the work, once it is live:** compare the ten tools with the desk's list. If they agree, the Implementer adds the README sentence and `state: done` in a small second pull request.
7. **Implementers of 08, 09 and 10:** carry on. Each checks whether their job reads a date from the database, and tells the Coordinator. Whatever that shows is judged inside `no-waiting-1`.

## 3. Reasons

1. Members are being misled now, so ending that comes before any plan, job or count of fixes.
2. Going back to an older version would not help: the page fails there too, because the change came from outside.
3. It worked until yesterday and users gain nothing new, so it is a bug fix, not new work.
4. It also fails on the commit that `no-waiting-1` started from, so that plan did not break it and it is no fix of that plan.
5. `no-waiting-1` already has its twelve jobs. This serves none of its criteria and takes no place there.
6. It restores `#c1` of `before-they-come`, which was accepted. The owner's yes of 2026-01-13 covers it, so no new one is needed.
7. An Implementer is free, so nobody has to stop work in hand.
8. Reading both forms is safe if older records keep the old one.
9. Not verified: I ran nothing, and this copy lacks `src/`, the vision and the initiative.
10. `before-they-come` says `state: closed`, which the template does not allow (`done` is its word). If the check refuses it, correct that separately; the mend does not wait.
