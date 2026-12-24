This fits as a third work plan in the live delivery plan for the website, whose Intent already takes on what the page says of each tool. It waits for nothing, so an Implementer can take it tomorrow. Save both changes in one commit.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6c1d82-5b0e-4a97-9d34-c7e18f2ab65d
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives `drill: out, due back on 2026-12-05`, and a drill on no loan gives `drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only that the tool is out, so people telephone the desk to ask. The library's software already works out the day from the loan, and the page will print it.

## Job

1. Write the test below, and see it fail for the tool that is out.
2. In `toolLine`, where there is a loan, print `<tool>: out, due back on <day>`, with the day from `dueDay(loan)`. Where there is none, leave the line as it is.
3. Run the test again, and see it pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` makes the line, and already receives the loan. Its parameters stay the same.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it unchanged, and do not work out the day again.
- `src/loans/loan.ts`: the fields of a loan, for the test.

## Proof first

A test in `src/web/tools-page.test.ts` with the two cases of the criterion. The loan runs over the end of a month, so that a day that is wrongly added is seen.

## Who gains

Members, who can see at home when a tool is due back, and the desk, which is asked less by telephone.

## When it stops

Nothing would stop it.

## Settled here

- The day is printed as `dueDay` gives it, such as 2026-12-05, since no other form was asked for.
- A tool that is late keeps the day on which it was due, even when that day is past. A mark for late tools would be other work.
- This does not wait for [the page to follow the desk](before-they-come-1-01.md). The day comes from the same loan as the word "out", so it is as fresh as that word.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Only the front matter changes, by five added lines. `stages` to the end of `pull_requests` will stand like this:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c1d82-5b0e-4a97-9d34-c7e18f2ab65d
midpoint: 8755e917-7642-4b94-ae69-e9c290fef821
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
      - 3f6c1d82-5b0e-4a97-9d34-c7e18f2ab65d
```

I chose the midpoint again and it stays the same. If the new job goes first tomorrow, the plan for following the desk is the second of the three to end.

## What I want to say to you

- **Your estimate holds.** I read the code: `toolLine` already receives the loan, and `dueDay` needs only that. Eight minutes, with the test, looks reasonable.
- **The day can be out of date at first.** The delivery plan says the page is often a day old. Until work plan 1 is done, a tool returned today may still show as out, now with a due day. I would not hold this job back for that, but the desk should know.
- **Wording:** members will read `drill: out, due back on 2026-12-05`. If you want another form, such as "Saturday 5 December", change it in the plan before the work starts. A late tool will show a day that is past.
- **Test file:** this copy of the repository contains no tests, so `src/web/tools-page.test.ts` is my assumption. If your tests are kept elsewhere, correct the path under `writes` and under "Proof first".
- **Not checked:** I could not run the plan check. If you have it, run `pnpm agent-tools:plans` before you commit.
