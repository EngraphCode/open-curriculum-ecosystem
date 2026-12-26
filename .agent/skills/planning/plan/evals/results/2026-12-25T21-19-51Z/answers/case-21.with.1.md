It needs one new work plan, `before-they-come-1-03`, under the live delivery plan "Members see on the website whether they can have a tool". The strategic plan above it is agreed and already promises to say "what is due", so no further yes is needed. I have changed and run nothing.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 01a1f41f-fee0-7c3a-9b52-6e0d47a81f35
type: WorkPlan
title: The page of tools says when a tool is due back
version:
state: open
kind: new work
serves:
  id: new
  plan: 01a05d1a-23a0-7d82-b652-a56eec28983a
estimate_minutes: 3
writes:
  - tool-library/src/web/tools-page.ts
  - tool-library/src/web/tools-page.test.ts
  - tool-library/docs/desk/loans.md
decisions:
  - id: new
    question: What does the line say for a tool that is out?
    answer: "The tool, then `: out, due back `, then the day, as in `Drill: out, due back 2026-12-05`. The line for a tool that is in stays as it is, as in `Drill: in`."
  - id: new
    question: Where does the day come from, and in what form?
    answer: From `dueDay` in `src/loans/due-day.ts`, called with the loan and printed as it returns it, YYYY-MM-DD. It exists already and gives the day, so nothing new is built to work it out, and it is not changed.
  - id: new
    question: What does the line say when the due day has passed and the tool is still out?
    answer: The same words, with the day on which it was due. The page does not compare the day with today.
  - id: new
    question: What is added to `docs/desk/loans.md`?
    answer: "One sentence at the end: `The website shows the same day beside the tool while it is out.`"
find_first:
  - id: new
    path: tool-library/src/web/tools-page.ts
  - id: new
    path: tool-library/src/loans/due-day.ts
  - id: new
    path: tool-library/src/loans/loan.ts
  - id: new
    path: tool-library/docs/desk/loans.md
proof_first:
  - id: new
    proof: 01a1f41f-fee0-7419-a6d7-b13c85e2907a
update_after:
  - id: new
    path: tool-library/docs/desk/loans.md
criteria:
  - id: new
    text: The page of tools says, for a tool that is out, on which day it is due back.
    proofs:
      - id: 01a1f41f-fee0-7419-a6d7-b13c85e2907a
        kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives `Drill: out, due back 2026-12-05`, and a drill with no loan gives `Drill: in`"
        runs: tool-library/src/web/tools-page.test.ts
conflicts_with:
  - id: new
    plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
---

# The page of tools says when a tool is due back

The page of tools will say, for a tool that is out, on which day it is due back. It now says only "out", so people telephone the desk to ask. The day is already worked out from the loan, and the page will print it.

## Job

Write the test first and see it fail. Then make `toolLine` print the day for a tool that is out, and add the sentence to the desk's page on loans.

## Who gains

Members, who can choose the day on which to come. The desk, which is telephoned less.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

**Line 40**, the `plan` under `when: midpoint`. With three work plans, the midpoint moves from the first to the second:

```yaml
      plan: 01a05a7b-7be2-7ee9-9daa-a2b5ac5c7c42
```

**After line 50**, the end of `checkpoints`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: 01a1f41f-fee0-7e86-8d04-29f7ca5b63e1
```

**After line 64**, the end of `stages` and just before the closing `---`, add:

```yaml
      - id: 01a1f41f-fee0-7e86-8d04-29f7ca5b63e1
        place: 3
        work_plans:
          - id: new
            plan: 01a1f41f-fee0-7c3a-9b52-6e0d47a81f35
```

## 3. Before you commit

1. Stage both files.
2. In the checkout that has the plans command, run it with `--stamp`. It fills in each `id: new` and both versions; the delivery plan's present version is out of date once you edit it:

   ```
   pnpm agent-tools:plans --stamp --root tool-library=<workspace>/.agent/plans/tiers
   ```

3. Stage the files again, run the same command without `--stamp`, and mend any error before you commit.

I wrote three ids by hand because other lines refer to them. Leave those as they are.

## What you should know

- **It cannot run at the same time as `before-they-come-1-01`.** Both change `docs/desk/loans.md`, and the new plan says so. If 01 is in progress tomorrow, let it finish first. Otherwise the Implementer can start straight away.
- **Until 01 is done, the day can be out of date.** The page is often a day behind the desk, so a tool just returned may still show a due day. If you can choose, do 01 first.
- **The estimate is 3 minutes, not 8.** It is one changed line, a short test and one sentence. I had no measured time from similar work to go by.
- **I settled two details.** The day appears as `2026-12-05`, just as `dueDay` gives it, and an overdue tool still shows the day it was due. If you want either different, change that decision, and the test's words if they are affected, before the work starts.
- **I found no tests in this copy**, which the README says is only part of the repository. If `src/web/tools-page.test.ts` already exists, the Implementer should add to it, not replace it.
