The change fits the live delivery plan, "The program keeps the rules of lending, so that no helper has to". That plan covers how much a member may borrow, and it sits under a strategic plan agreed in September. So it needs one new work plan and an entry in the delivery plan, and no further agreement.

## New file

`.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 7c3e9b52-4f0d-4a86-b1e7-95d2c86af013
type: WorkPlan
title: The program lets a member have five tools at home
number: 3
serves: d6345fe3-533f-4934-aa58-69f551431ba1
criteria:
  - id: "#c1"
    text: The program lends a member a fifth tool, and does not lend a sixth.
    proofs:
      - kind: test
        shows: a member with four tools at home may borrow one more, and a member with five may not
edges: []
writes:
  - repository: tool-library
    path: src/loans/limit.ts
  - repository: tool-library
    path: src/loans/limit.test.ts
estimate_minutes: 5
---

# The program lets a member have five tools at home

The program will let a member have five tools at home at a time, where it now allows three. People who do up a room have to come back for the fourth tool. The limit is one number in the code, and that number and its tests will change.

## Job

1. In `src/loans/limit.test.ts`, replace the two tests with those under "Proof first". Run the file with Vitest, and see the first test fail.
2. In `src/loans/limit.ts`, change `MOST_TOOLS` from 3 to 5. Change nothing else there.
3. Run the file again, and see both tests pass.

## Inputs

- The number, five, was agreed at the meeting on Tuesday 17 November 2026. It holds from the day the program allows it, so the change waits for no date. The owner reported this on 19 November 2026.
- `src/loans/limit.ts` holds `MOST_TOOLS`. `mayBorrow` there compares the tools at home with it, and stays as it is.
- `src/desk/member-page.ts` shows `MOST_TOOLS` on the member's page, so the page will say five with no change.
- `docs/desk/new-members.md` sends the reader to the member's page for the limit and gives no number, so it stays as it is.

## Proof first

Two tests take the place of the two that hold the limit at three:

- "lends a fifth tool": `mayBorrow(4)` is `true`. It fails until the number changes.
- "does not lend a sixth": `mayBorrow(5)` is `false`. It passes before the change too, and guards against a limit set too high.

## Who gains

Members who do up a room, who can take home all they need in one visit, up to five tools. Helpers, whose program applies the new limit for them.

## When it stops

Nothing would stop it: the number is agreed, and the work waits for nothing.
```

## Changed file

`.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

`stages` will stand as:

```yaml
stages:
  - - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
    - d2f440c2-df12-4c6c-9024-849e2fab24fd
    - 7c3e9b52-4f0d-4a86-b1e7-95d2c86af013
```

In `pull_requests`, add this after the entry `"#B"`, directly above `edges: []`:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 7c3e9b52-4f0d-4a86-b1e7-95d2c86af013
```

Everything else there stays, including `midpoint`: the first work plan is still nearest the middle of the estimated time.

## What I want to say to you

- **You are right about the size.** `MOST_TOOLS` is the only place in the code that sets the limit. The two tests in `limit.test.ts` hold it at three, so they change with it. The member's page follows by itself, and the desk pages give no number. Five minutes is your figure, and I found no record of past working times to check it against.
- **Before tomorrow:** save both changes, stage them, and run `pnpm agent-tools:plans` if that command is available in this repository. I could not run it, so the plans are unchecked. If it names no error, commit them together.
- **Running the tests:** I found no `package.json` in the folder, so tell the Implementer how you run Vitest if it isn't obvious.
- **After the work:** the delivery plan asks for a Code Reviewer before the pull request opens. Members can have five tools once the changed program is running at the desk, so that is the day to tell the helpers.

There is nothing you need to decide before the Implementer starts.
