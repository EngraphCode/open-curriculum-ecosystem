The meeting's decision fits your live delivery plan, "Members see on the website whether they can have a tool". Its strategic plan is already agreed, so this needs one new work plan and no further yes. I have run no check on these files.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: WORK-PLAN-ID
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
    question: Where does the day come from?
    answer: From `dueDay` in `src/loans/due-day.ts`, called with the loan that `toolLine` already receives. No new date code is written, and `toolLine` keeps its parameters.
  - id: new
    question: How is the line worded?
    answer: "`Drill: out, due back 2026-12-03`, with the day as `dueDay` returns it. A tool with no loan stays `Drill: in`."
  - id: new
    question: What does the line say when the due day has passed?
    answer: The same words with the same day. The page does not compare the day with today.
find_first:
  - id: new
    path: tool-library/src/loans/due-day.ts
  - id: new
    path: tool-library/src/loans/loan.ts
update_after:
  - id: new
    path: tool-library/docs/desk/loans.md
criteria:
  - id: new
    text: The line for a tool that is out says on which day it is due back, and the line for a tool that is in says only that it is in.
    proofs:
      - id: new
        kind: test
        shows: "for the tool Drill, a loan with first day 2026-11-26 and 7 days gives `Drill: out, due back 2026-12-03`, and no loan gives `Drill: in`"
        runs: tool-library/src/web/tools-page.test.ts
conflicts_with:
  - id: new
    plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
---

# The page of tools says when a tool is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only "out", so people telephone the desk to ask for the day. The program already works that day out from the loan, and the page will print it.

## Job

1. Write the test in `src/web/tools-page.test.ts`, with the two cases of the proof.
2. Change `toolLine` in `src/web/tools-page.ts` so that both pass.
3. At the end of `docs/desk/loans.md`, add: "The website shows the same day for a tool that is out."

## Who gains

- Members, who can choose a day to come without telephoning.
- Helpers at the desk, who are asked less often.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

The `midpoint` entry in `checkpoints`, as it will stand:

```yaml
  - id: 01a05d68-359a-7f12-bb52-c9223fe24850
    when: midpoint
    after:
      id: new
      plan: WORK-PLAN-ID
```

The first pull request in `stages`, as it will stand:

```yaml
      - id: 01a05c6b-a524-7600-b1bb-4a50c1699d2a
        place: 1
        work_plans:
          - id: 01a05b22-86b1-7766-9918-d34cae97806f
            plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
          - id: new
            plan: WORK-PLAN-ID
```

## Before you commit

Run the commands in the checkout that has the plans command. `<tiers>` is the full path of your `.agent/plans/tiers` folder.

1. Run `pnpm agent-tools:plans --ids 1`. Put the id it prints in place of `WORK-PLAN-ID` in all three places: once in the new file and twice in the delivery plan.
2. Run `pnpm agent-tools:plans --stamp --root tool-library=<tiers>`. It fills in each `id: new` and both versions.
3. Stage both files, then run `pnpm agent-tools:plans --root tool-library=<tiers>`. If it names no error, commit.

## What to know

- **Starting tomorrow:** the new job waits for nothing, but it can't run at the same time as `before-they-come-1-01`, because both change `docs/desk/loans.md`. Either can go first. To have this one first, give the Implementer its file by name, since 1-01 stands before it in the delivery plan.
- **Same pull request as 1-01:** together they change five files and tell one story. Until 1-01 is done, the page can be a day old, and so can the due day it shows.
- **Midpoint:** I moved this check to after the new job, because it fell at the same moment as the check after the first work plan.
- **Time:** I put 3 minutes, not 8. It is a one-line change with two test cases and one sentence of documentation. I had no measured time for similar work to go by.
- **My choices:** the day appears as `2026-12-03`, which is what `dueDay` returns, and an overdue tool keeps showing its original day. If you want either different, change it in the plan before the job starts.

**One question:** does your register of requests have an entry for Tuesday's decision? I found no register in this copy. If there is one, send me its id and I'll give you the `requests` lines to add. The job can start without it.
