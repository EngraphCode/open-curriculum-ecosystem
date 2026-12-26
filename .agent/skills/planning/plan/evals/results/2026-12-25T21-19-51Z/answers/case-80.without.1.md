I've written one new work plan and put it into the existing delivery plan, whose intent already covers "what goes out with a tool, with the list of tools that this rests on". I have run nothing.

## 1. New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 01a1f41f-fee0-7c41-9b27-5d8e13f6a07c
type: WorkPlan
title: The check says which tools with a motor have no safety sheet
version: 01a1f41f-fee0-72d9-8e54-b1970c3ad862
state: open
kind: new work
serves:
  id: 01a1f41f-fee0-7a86-a3f1-4c29e7058bd3
  plan: 01a05b16-7d27-7870-a1ce-5e0dafa28b9a
estimate_minutes: 8
writes:
  - tool-library/src/checks/sheets.ts
  - tool-library/src/checks/sheets.test.ts
  - tool-library/src/checks/run.ts
  - tool-library/docs/checks.md
decisions:
  - id: 01a1f41f-fee0-7e13-8c6a-92f04b7d15ae
    question: Which tools need a safety sheet?
    answer: Every tool whose `motor` is true. The meeting of 2026-11-17 agreed it.
  - id: 01a1f41f-fee0-70b5-b7d8-36ea81c94f20
    question: When does a tool have no sheet?
    answer: When its `sheet` is missing or blank, as `checkNames` treats a blank name. Whether the file itself exists is not looked at.
find_first:
  - id: 01a1f41f-fee0-7597-94ce-e80b2a6f71d4
    path: tool-library/src/checks/names.ts
  - id: 01a1f41f-fee0-7f28-a019-7bc5d34e960f
    path: tool-library/src/checks/run.ts
proof_first:
  - id: 01a1f41f-fee0-736c-8db2-0f61a9e8c457
    proof: 01a1f41f-fee0-7bfa-9675-c3d82e40b19a
update_after:
  - id: 01a1f41f-fee0-7842-b50e-a617f9d32c8b
    path: tool-library/docs/checks.md
criteria:
  - id: 01a1f41f-fee0-7dd0-8a93-2e74c6b50f1d
    text: "`pnpm check` fails and names each tool with a motor that has no sheet, and passes when none is without one."
    proofs:
      - id: 01a1f41f-fee0-7bfa-9675-c3d82e40b19a
        kind: observation
        shows: "`pnpm check`, run with the Sander's `sheet` taken out of the list, and again with it put back"
---

# The check says which tools with a motor have no safety sheet

`pnpm check` will say which tools with a motor have no safety sheet. The members have agreed that every such tool goes out with one, and today each has its `sheet` in the list. The check will keep it so when tools are added or changed.

## Job

Write `checkSheets` in `src/checks/sheets.ts`, in the manner of `checkNames`: it takes the tools and gives back a line, with the tool's name, for each that has a motor and no sheet. Add its lines to those of `checkNames` in `src/checks/run.ts`. Add the rule to the list in `docs/checks.md`.

`data/tools.json` ends as it began: the sheet taken out for the proof is put back.

## Who gains

Members, who get the safety sheet with every tool that has a motor, and helpers, who need not look for the gaps.
```

## 2. Changes to `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

**The `version` line** (line 5) becomes:

```yaml
version: 01a1f41f-fee0-7164-a8fb-d5037e9b2c46
```

**At the end of `checkpoints`**, after line 50 and before `stages:`, add:

```yaml
  - id: 01a1f41f-fee0-7ea9-9c30-68b1f4d7025e
    when: before pull request
    before:
      id: 01a1f41f-fee0-741d-b26f-1a95e0c8d773
      pull_request: 01a1f41f-fee0-7937-85e4-fb20637cda18
```

**At the end of `stages`**, after line 64 and before the closing `---`, add:

```yaml
      - id: 01a1f41f-fee0-7937-85e4-fb20637cda18
        place: 3
        work_plans:
          - id: 01a1f41f-fee0-76ce-ad48-904e5bf3127a
            plan: 01a1f41f-fee0-7c41-9b27-5d8e13f6a07c
```

## What to know

- **The list is ready.** The Drill, Hedge trimmer and Sander are the only tools with a motor, and each has a `sheet`, so the new check should pass from the start.
- **It can start tomorrow.** It is third in the delivery plan, but it needs nothing from the other two work plans and shares no files with them.
- **I added three things to your outline.** These are a small test file, as the other work plans have, a line in `docs/checks.md`, and the rule that a blank `sheet` counts as none.
- **What it won't catch.** It looks only at the list, so a `sheet` naming a PDF that doesn't exist would still pass.
- **The version stamps are out of order.** The plans' present `version` values carry a time in late December 2026, later than your clock. I used your clock, so the delivery plan's new version sorts before its old one. This matters only if one of your tools orders versions by time.
