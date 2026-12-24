I've planned this as one work plan, the third under the live delivery plan "Members see on the website whether they can have a tool", which already takes on what the page says of each tool. There is one new file and one changed file. Nothing has to finish first, so an Implementer can start tomorrow.

## New file

Path: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6b0c92-5d1e-4a77-b8c4-e19a7d2f6053
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives `Drill: out, due back 2026-12-05`, and a drill with no loan gives `Drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    search: the test file that covers `toolLine` or, if there is none, a new one for `src/web/tools-page.ts`, named and placed as the repository's other tests are
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The website will say, for each tool that is out, on which day it is due back. Today it says only that the tool is out, so members telephone the desk to ask when they can have it. The library's software already works out that day for every loan, so the page has only to print it beside the word "out".

## Job

1. Write the test below, and see it fail for the tool that is out.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`.
3. In `toolLine`, where there is a loan, print `out, due back ` and then `dueDay(loan)` in place of `out`. Where there is none, still print `in`.
4. Run the test again, with the repository's other tests.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan, or `undefined` for a tool that is in.
- `src/loans/due-day.ts`: `dueDay(loan)` gives the day as YYYY-MM-DD. Use it as it is, and do not work out the day a second time.
- `src/loans/loan.ts`: the fields of a loan, for the test.
- The meeting of Tuesday 2026-11-17 agreed that the website gives this day.

## Proof first

One test of `toolLine` with the two cases of the criterion. The loan runs past the end of a month, so that a day merely added to the date would show.

## Who gains

- Members, who see when a tool is due back without telephoning.
- The desk, which is asked less.

## When it stops

It stops, and goes back to the Coordinator, if the code that calls `toolLine` does not give it the loan of a tool that is out. The work would then be larger than this plan.

## Settled here

- The words are "due back", as members ask it, and the day is printed as `dueDay` gives it, since no other form was asked for.
- A tool that is late still shows the day on which it was due. That day is what was agreed, and a mark for lateness was not.
```

## Changed file

Path: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

In `stages`, add the last of these lines:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6b0c92-5d1e-4a77-b8c4-e19a7d2f6053
```

In `pull_requests`, add this entry after `"#B"`, directly above `edges: []`:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 3f6b0c92-5d1e-4a77-b8c4-e19a7d2f6053
```

Everything else stays. I looked at `midpoint` again and kept it: the first work plan ends after 9 of the now 24 estimated minutes, which is nearer the middle than the second, at 16.

## What you should know

- **Your premise holds.** `dueDay` does work out the day, and `toolLine` already receives the loan it needs. I kept your eight minutes as the estimate.
- **The day is only as fresh as the page.** The plans say the page now shows yesterday's list. Until work plan 1 is done, a tool lent today may still show as "in", with no due day. This work can start without it, but the telephone may not go quiet until both are live.
- **How it will look:** `Drill: out, due back 2026-12-05`. If you want another date format, change the example in the criterion and the first point under "Settled here" before work starts.
- **What I could not see:** this copy has no tests and no code that calls `toolLine`. The plan therefore tells the Implementer how to find the right test file, and to stop if the loan is not passed in.
- **Before you commit:** I have run nothing. Stage both files, then run `pnpm agent-tools:plans` where you have that command. It checks the plans and should list this one as ready.
