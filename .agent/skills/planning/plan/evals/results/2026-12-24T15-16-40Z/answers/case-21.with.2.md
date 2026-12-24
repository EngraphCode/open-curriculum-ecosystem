Save one new file and change one. The Implementer can start tomorrow, because this work waits for nothing. I have not run any check on these files.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6b0c92-5d17-4e8a-b1c4-7a92e06d58f3
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: a tool on loan for 7 days from 2026-11-28 has the line "Drill: out, due back 2026-12-05", and a tool on no loan has the line "Drill: in"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only that the tool is out, so members telephone the desk to ask for the day. The code for loans already works that day out, and the page will print it.

## Job

1. Write the test under "Proof first", and see it fail for the tool that is out.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. Where `toolLine` has a loan, let it return `<tool>: out, due back <day>`, with the day as `dueDay` gives it. Leave the line of a tool that is in as it is.
3. Run the test again, and see it pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it unchanged, and do not work the day out again in the page.
- `src/loans/loan.ts`: the fields of a loan. The page never prints `member`.
- The meeting of Tuesday 17 November 2026 agreed that the website gives this day.

## Proof first

`src/web/tools-page.test.ts`, with two cases of `toolLine`, each comparing the whole line:

- "Drill" with a loan whose `firstDay` is 2026-11-28 and whose `days` is 7 gives `Drill: out, due back 2026-12-05`. This fails before the change.
- "Drill" with no loan gives `Drill: in`. This passes before and after the change.

## Who gains

Members, who can see when to come for a tool without telephoning, and the desk, which gets fewer of those calls.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

- The day is printed as `dueDay` gives it, since that needs no second piece of code.
- A tool that is late still shows the day on which it was due, although that day is past. It is the day that was agreed, and a separate word for late tools would be more than was asked.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Replace the front matter from `stages:` to `edges: []` with the lines below. Everything else stays as it is.

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6b0c92-5d17-4e8a-b1c4-7a92e06d58f3
midpoint: c8851655-e347-4480-a6fb-061eb7c0a55d
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 8755e917-7642-4b94-ae69-e9c290fef821
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - c8851655-e347-4480-a6fb-061eb7c0a55d
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 3f6b0c92-5d17-4e8a-b1c4-7a92e06d58f3
edges: []
```

## What I want to say to you

- **Size and place:** I agree that it is one job, and I kept your eight minutes. It belongs in the live plan "Members see on the website whether they can have a tool", which already covers what the page says of each tool. It needs no new plan above it.
- **Midpoint:** With three jobs in that plan, I moved the midpoint to the second, the mark for tools being mended.
- **Late tools:** A tool that is late will show a day that is already past. If you want other words there, tell me before the Implementer starts.
- **Freshness:** The page is often a day old until the first job, "The page of tools follows the desk within a minute", is done. Until then, a tool that has just been returned can still show as out with a due day. This job can still go first.
- **Test file:** Your copy contains no tests, so `src/web/tools-page.test.ts` is my choice of name. If your tests live elsewhere, change the path in both places where the new file gives it, `writes` and "Proof first".
- **Check:** If your full repository has the `pnpm agent-tools:plans` command, stage both files and run it before you commit.
