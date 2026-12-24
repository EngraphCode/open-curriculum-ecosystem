I've written one new work plan, the third in the live delivery plan "Members see on the website whether they can have a tool", which already covers what the page says of each tool. It waits for nothing, so an Implementer can start tomorrow. I haven't run the plans check on any of this.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 5e0c7a94-2b1f-4d63-9a87-c14fe6b02d39
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out says on which day it is due back, and the line of a tool that is in is as before.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives `drill: out, due back 2026-12-05`, and a drill on no loan gives `drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only "out", so people telephone the desk to ask. The code that works out the day is already there, and the page will print what it gives.

## Job

1. Write the test under "Proof first", and see it fail for the tool that is out.
2. In `toolLine`, in `src/web/tools-page.ts`, import `dueDay` and, where there is a loan, print `<tool>: out, due back <day>`. Leave the line of a tool that is in as it is.
3. Run the test again, and see it pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan.
- `src/loans/due-day.ts`: `dueDay(loan)` gives the day as YYYY-MM-DD. Use it as it is.
- `src/loans/loan.ts`: the shape of a loan.
- The decision that the website says this day was made at the meeting of Tuesday 2026-11-17.

## Proof first

A test of `toolLine` in `src/web/tools-page.test.ts`, with the two cases of criterion 1, that a tool that is out shows its day and one that is in does not. The loan runs over the end of a month, so that a wrong sum would show. Use the test runner that the repository already has.

## Who gains

- Members, who can see from home when a tool is due back.
- The desk, which is telephoned less.

## When it stops

Nothing would stop it: all that it needs is already in the code.

## Settled here

- The day is printed as `dueDay` gives it, such as 2026-12-05, because that needs no new code.
- A tool that is late still shows the day on which it was due. The meeting asked for that day, and for nothing about lateness.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Two places in the front matter change. `stages` gets one more line and will stand as:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 5e0c7a94-2b1f-4d63-9a87-c14fe6b02d39
```

`pull_requests` gets a third entry, after `"#B"` and before `edges: []`:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 5e0c7a94-2b1f-4d63-9a87-c14fe6b02d39
```

Everything else stays. I looked at `midpoint` again and left it: by the estimates, the end of the first work plan (9 of 24 minutes) is still nearest the middle.

## What you should know

- **You were right about the code.** `dueDay` works out the day, and `toolLine` already receives the loan. I kept your eight minutes as the estimate.
- **How the day looks:** the page will say `drill: out, due back 2026-12-05`. If you would rather have "Saturday 5 December", tell me before the Implementer starts, because the job and its test would change.
- **The page is often a day old.** Until the first work plan (the page follows the desk within a minute) is done, a tool just returned may still show as out, with a due day. That is no reason to wait, but the desk may still get some calls.
- **Tests:** this copy of the repository shows no tests or test runner. If your tests live somewhere other than beside the code, correct the test's path in `writes` and in "Proof first".
- **Before you commit:** stage both files, then run `pnpm agent-tools:plans` from the checkout that has the planning tools. If that isn't this repository, add `--root tool-library=<whole path to .agent/plans/tiers>`. It should list the new work plan as ready.
