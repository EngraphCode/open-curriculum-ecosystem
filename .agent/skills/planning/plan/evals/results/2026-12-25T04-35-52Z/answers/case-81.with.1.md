I've set this up as one new work plan, with its entry in the live delivery plan. An Implementer can start tomorrow: it falls under a strategic plan that is already agreed, and it waits for nothing. I've only read the files; no check has been run on these plans.

## New file

`.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 7c3e9a54-2b6f-4d18-9e07-5fa1c8d2b463
type: WorkPlan
title: The program lets a member have five tools at home
number: 3
serves: d6345fe3-533f-4934-aa58-69f551431ba1
criteria:
  - id: "#c1"
    text: The program's rule lets a member with four tools at home borrow a fifth, and does not let one with five borrow a sixth.
    proofs:
      - kind: test
        shows: with four tools at home the answer is yes, and with five it is no
  - id: "#c2"
    text: The page that helpers use for a new member gives the same number as the program.
    proofs:
      - kind: reading
        shows: docs/desk/new-members.md says five tools, in the same pull request that sets MOST_TOOLS to 5
        reader: Code Reviewer
edges: []
writes:
  - repository: tool-library
    path: src/loans/limit.ts
  - repository: tool-library
    path: src/loans/limit.test.ts
  - repository: tool-library
    path: docs/desk/new-members.md
estimate_minutes: 5
---

# The program lets a member have five tools at home

A member will be able to have five tools at home at a time, where the most has been three. People who do up a room now have to come back for the fourth. The number changes in the program, in its tests and on the page that helpers use for new members, all in one pull request, so that the desk and the program say the same from the same day.

## Job

1. In `src/loans/limit.test.ts`, change the two tests as "Proof first" says, and see the first one fail.
2. In `src/loans/limit.ts`, change the line to `export const MOST_TOOLS = 5;`. Change nothing else there.
3. Run the tests again, and see both pass.
4. In `docs/desk/new-members.md`, change the line to `- You may have five tools at home at a time.`
5. Put all three files in one pull request, which is `#C` of the delivery plan.

## Inputs

- The rule: five tools at home at a time, from the day the program allows it. It was agreed at the meeting on Tuesday 17 November 2026, as the owner reported on 19 November 2026.
- `src/loans/limit.ts` holds the number, now 3, in `MOST_TOOLS`. `mayBorrow` compares with it.
- `src/desk/member-page.ts` takes its number from `MOST_TOOLS`, so it follows without a change.
- `docs/desk/new-members.md` has the old number in words. No other page under `docs/desk/` gives it.

## Proof first

In `src/loans/limit.test.ts`, the two tests become:

- `lends a fifth tool`, which expects `mayBorrow(4)` to be `true`. It fails while the number is 3.
- `does not lend a sixth`, which expects `mayBorrow(5)` to be `false`. It passes before and after, and guards against a number that is too high.

## Who gains

- Members, who can take home what a whole room needs in one visit.
- Helpers, who tell new members the same number that the program uses.

## When it stops

It stops if the old limit turns out to be held in a place that `writes` does not name. The Implementer then tells the Coordinator, and does not merge a part of the change.

## Settled here

- **The page for helpers changes in the same pull request as the program.** The new rule holds from the day the program allows it, so the page must not promise five earlier, or three later.
- **The estimate has no measured work behind it.** It rests on the size of the change: four short edits in three files.
```

## Changed file

`.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

Replace the lines from `stages:` to the last line before `edges: []` with:

```yaml
stages:
  - - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
    - d2f440c2-df12-4c6c-9024-849e2fab24fd
    - 7c3e9a54-2b6f-4d18-9e07-5fa1c8d2b463
midpoint: d2f440c2-df12-4c6c-9024-849e2fab24fd
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - d2f440c2-df12-4c6c-9024-849e2fab24fd
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 7c3e9a54-2b6f-4d18-9e07-5fa1c8d2b463
```

The midpoint moves to the second work plan because there are now three.

## What to know

- **It is still one job of about five minutes, but it touches three files.** The two tests in `src/loans/limit.test.ts` hold the old limit, and one would fail. `docs/desk/new-members.md` also tells new members "three tools".
- **I found nothing that calls `mayBorrow`, the function that applies the limit.** In the files here, only its own tests use it. The member's page shows the number but refuses nothing. If the loan screen's code is kept elsewhere, check that it uses this function and has no 3 of its own. If there is no such code, the program doesn't enforce any limit yet, and that would be a separate job. It need not hold this one up.
- **Before you commit,** stage both plan files and run your plans check, if you have it set up: `pnpm agent-tools:plans`.
