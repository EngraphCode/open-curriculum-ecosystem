I've set this up as one work plan in the live delivery plan, "Members see on the website whether they can have a tool". Save one new file and change two places in an existing one. Nothing holds it up, so an Implementer can start tomorrow.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6c1b92-5d0e-4a7b-9c48-e21f7ad06b35
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: a loan of 7 days from 2026-11-19 gives "out, due back 2026-11-26", and a tool with no loan gives "in" and no day
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only "out", so members telephone the desk to ask. The code already works out that day for a loan, and the page will print it.

## Job

1. Write the test below, and see it fail.
2. In `toolLine`, for a tool with a loan, print `<tool>: out, due back <day>`, with the day from `dueDay(loan)`.
3. Run the test again, and see it pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan of a tool that is out.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is, and do not work out the day a second time.
- `src/loans/loan.ts`: a loan also names the member. The page never shows that name.

## Proof first

A test of `toolLine` in `src/web/tools-page.test.ts`, with two cases:

- the tool `drill`, on a loan with `firstDay` 2026-11-19 and `days` 7, gives `drill: out, due back 2026-11-26`;
- the tool `drill` with no loan gives `drill: in`.

## Who gains

Members, who can see at home when to come for a tool that is out. The desk, which is telephoned less.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

The day is printed as `dueDay` gives it, since that needs no second format.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

`stages` and `midpoint` will stand as:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c1b92-5d0e-4a7b-9c48-e21f7ad06b35
midpoint: c8851655-e347-4480-a6fb-061eb7c0a55d
```

In `pull_requests`, add this entry after `"#B"`, directly before `edges: []`:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 3f6c1b92-5d0e-4a7b-9c48-e21f7ad06b35
```

## What you should know

- **The code is as you said.** `dueDay` works out the day, and `toolLine` already receives the loan it needs. I kept your eight minutes as the estimate.
- **The wording is my choice.** The page will say `drill: out, due back 2026-11-26`. If you want other words or another form of date, change them in the plan before the start: in the criterion's proof, Job, Proof first and Settled here.
- **An overdue tool will show a day that has passed.** The plan adds no special wording for that.
- **The page can still be a day old** until work plan 1, "The page of tools follows the desk within a minute", is done. This job need not wait for it, but until then a returned tool can still show as out, now with a day.
- **The midpoint moves** from the first work plan to the second, because there are now three.
- **Check the test file's place.** I see no tests in this copy, so `src/web/tools-page.test.ts` is my assumption. If your tests live elsewhere, change the path under `writes` and in Proof first.
- **Nothing has been run.** I wrote the new `id` by hand. If you have the `pnpm agent-tools:plans` check, run it on these plans before you commit.
