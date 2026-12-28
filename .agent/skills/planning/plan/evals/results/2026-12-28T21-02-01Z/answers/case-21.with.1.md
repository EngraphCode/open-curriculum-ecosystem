The job belongs under the delivery plan that is already live, `before-they-come-1`, because its strategic plan promises that members will know "what is due". That strategic plan is agreed, so the job needs no new parent and no further yes. It takes one new file and one changed file.

The plans need two new ids, which only the plans command may make. Before saving, run `pnpm agent-tools:plans --ids 2`. Put the first id wherever I wrote `<ID-1>` and the second wherever I wrote `<ID-2>`; each stands in two places. Leave every `new` as it is.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: <ID-1>
type: WorkPlan
title: The page of tools says when a tool is due back
version: new
state: open
kind: new work
serves:
  id: new
  plan: 01a05d1a-23a0-7d82-b652-a56eec28983a
estimate_minutes: 8
writes:
  - tool-library/src/web/tools-page.ts
  - tool-library/src/web/tools-page.test.ts
  - tool-library/docs/desk/loans.md
decisions:
  - id: new
    question: Where does the day come from?
    answer: From `dueDay` in `src/loans/due-day.ts`, called with the loan that `toolLine` is given. The page works out no day itself, and `dueDay` is not changed.
  - id: new
    question: How does the line read?
    answer: 'For a tool that is out, "Drill: out, due back 2026-11-26", with the day as `dueDay` gives it. For a tool that is in, "Drill: in", as now.'
  - id: new
    question: What does the line say once the due day has passed and the tool is still out?
    answer: The same words, with the same day. The page does not compare the day with today.
  - id: new
    question: What is added to `docs/desk/loans.md`?
    answer: 'One sentence at its end: "While the tool is out, the website shows the same day."'
find_first:
  - id: new
    path: tool-library/src/web/tools-page.ts
  - id: new
    path: tool-library/src/loans/due-day.ts
  - id: new
    path: tool-library/src/loans/loan.ts
  - id: new
    path: tool-library/docs/desk/loans.md
update_after:
  - id: new
    path: tool-library/docs/desk/loans.md
criteria:
  - id: new
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in is as before.
    proofs:
      - id: new
        kind: test
        shows: 'a drill lent on 2026-11-19 for 7 days gives "Drill: out, due back 2026-11-26", and a drill with no loan gives "Drill: in"'
        runs: tool-library/src/web/tools-page.test.ts
conflicts_with:
  - id: new
    plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
---

# The page of tools says when a tool is due back

For each tool that is out, the page of tools on the website will also give the day on which it is due back. The function that writes the line for a tool already receives the loan. It will take the day from the function that the program already has for this, and put it after the word "out". The line for a tool that is in stays as it is.

## Why

The website says that a tool is out, but not until when. Members have to telephone the desk to learn the day.

## Job

1. Write the test in `src/web/tools-page.test.ts`, with the two cases that the proof names, and see the first one fail.
2. Change `toolLine` in `src/web/tools-page.ts` as decided above.
3. Add the sentence to `docs/desk/loans.md`.

If other code relies on the exact text that `toolLine` returns, stop and tell the Coordinator.

## Who gains

- **A member who wants a tool that somebody else has**
  - **When:** They look at the website, and the tool is out.
  - **Value:** Choose a day for their job without telephoning.
  - **Happened:** Until now, people have telephoned the desk to ask for the day.
- **A helper at the desk**
  - **When:** The telephone rings while a member stands in front of them.
  - **Value:** Point the caller to the website for this and for the next time.
  - **Happened:** The desk has answered this question by telephone until now.

## Impact

Our own reading: the desk is interrupted less often, and members time their visit for when the tool should be back.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

**Lines 36 to 40**, the midpoint, will stand as below. With three jobs, the midpoint moves to the end of the second.

```yaml
  - id: 01a05d68-359a-7f12-bb52-c9223fe24850
    when: midpoint
    after:
      id: new
      plan: 01a05a7b-7be2-7ee9-9daa-a2b5ac5c7c42
```

**After line 50**, before `stages:`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: <ID-2>
```

**After line 64**, before the closing `---`, add:

```yaml
      - id: <ID-2>
        place: 3
        work_plans:
          - id: new
            plan: <ID-1>
```

Nothing else in it changes by hand. The next step renews its `version`.

## 3. Stamp, check and commit

1. Run `pnpm agent-tools:plans --stamp --root tool-library=<whole path of .agent/plans/tiers>`. It fills in each `new` and both versions.
2. Stage both files.
3. Run the same command without `--stamp`, and send me any error it names.
4. Commit once it names none. The Implementer needs the plan committed before starting.

I could not run the command, so neither file has been checked yet. This copy of the repository doesn't contain the command, so run it from the checkout that does.

## What you should know

- **Starting tomorrow:** this job and `before-they-come-1-01` both change `docs/desk/loans.md`, so they must not run at the same time. I can't see whether anyone has started 1-01. If someone has, this job waits until 1-01 is done. If not, give the Implementer this page by name, because the command may list 1-01 first.
- **How the day looks:** it will read `2026-11-26`, exactly as `dueDay` gives it. If you would rather have "Thursday 26 November", tell me before the job starts, as the plan must change first.
- **Late tools:** a tool that is not brought back on time keeps showing its old due day. The page won't say that it is late.
- **Eight minutes:** I kept your figure, and it includes the test and the sentence for the desk. I found no record of how long similar jobs really took.
- **Other uses of the line:** I found no other code here that uses `toolLine`, but the README says this is only part of the repository. That is why the plan tells the Implementer when to stop.
- **Your request's id:** I found no register of requests here. If you keep one and Tuesday's decision is in it, send me the id and I'll give you the lines to add. The job need not wait for that.
