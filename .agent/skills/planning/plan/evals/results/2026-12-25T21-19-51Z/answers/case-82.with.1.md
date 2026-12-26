Your estimate of five minutes looks right, and no yes is still needed. The job fits the live delivery plan, whose Intent covers "how much" a member may borrow, under a strategic plan that is already agreed. It takes one new work plan and three edits to the delivery plan. I have run nothing, so neither file has been checked.

## 1. New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: 01a1f41f-fee0-7b3e-9c41-5d2a8e07f6b3
type: WorkPlan
title: A member may have five tools at home
version: new
state: open
kind: new work
serves:
  id: new
  plan: 01a05b16-7d27-7870-a1ce-5e0dafa28b9a
estimate_minutes: 5
writes:
  - tool-library/src/loans/limit.ts
  - tool-library/src/loans/limit.test.ts
decisions:
  - id: new
    question: How many tools may a member have at home at a time, and from when?
    answer: Five, as agreed at the meeting on Tuesday 2026-11-17. It holds from the day the changed program is in use, so no date goes into the code.
  - id: new
    question: Where does the number change?
    answer: Only in `MOST_TOOLS`, in `src/loans/limit.ts`. The member's page reads it from there, and `docs/desk/new-members.md` gives no number, so neither is edited.
find_first:
  - id: new
    path: tool-library/src/loans/limit.ts
  - id: new
    path: tool-library/src/loans/limit.test.ts
  - id: new
    path: tool-library/src/desk/member-page.ts
  - id: new
    path: tool-library/docs/desk/new-members.md
proof_first:
  - id: new
    proof: 01a1f41f-fee0-74a9-8e6d-b13f7c925ad0
update_after:
  - id: new
    path: tool-library/src/loans/limit.ts
criteria:
  - id: new
    text: The program's rule lets a member borrow a fifth tool, and not a sixth.
    proofs:
      - id: 01a1f41f-fee0-74a9-8e6d-b13f7c925ad0
        kind: test
        shows: a member with four tools at home may borrow one more, and a member with five may not
        runs: tool-library/src/loans/limit.test.ts
---

# A member may have five tools at home

The program will let a member have five tools at home at a time, where the limit until now has been three. People who do up a room have to come back for the fourth. One number in the program changes, and its test with it.

## Job

1. In `src/loans/limit.test.ts`, replace the two tests. `lends a fifth tool` expects `mayBorrow(4)` to be `true`, and `does not lend a sixth` expects `mayBorrow(5)` to be `false`. Run them: the first fails.
2. In `src/loans/limit.ts`, set `MOST_TOOLS` to `5`. Run them again: both pass.
3. Read the comments in `limit.ts` again, and correct any that is no longer true.

Only the test calls `mayBorrow` today. Calling it from the loan page is not part of this job.

## Who gains

Members, who can take home what a whole room needs in one visit, and helpers, who read the new limit on the member's page.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

**The midpoint** (lines 36–40) moves to after the second of what are now three work plans. Only the last line differs:

```yaml
  - id: 01a05df0-e943-7692-90c4-70adf53172a3
    when: midpoint
    after:
      id: 01a05cd7-5cec-7ac2-8d04-d3d44878bb79
      plan: 01a05cc4-e277-77d9-9dd1-6b318549a8fc
```

**A new checkpoint**, inserted after line 50 and directly before `stages:`:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: 01a1f41f-fee0-7d52-a7f8-2c96e4b01b8d
```

**A new pull request**, inserted after line 64 and directly before the closing `---`:

```yaml
      - id: 01a1f41f-fee0-7d52-a7f8-2c96e4b01b8d
        place: 3
        work_plans:
          - id: new
            plan: 01a1f41f-fee0-7b3e-9c41-5d2a8e07f6b3
```

## 3. Before you commit

The plans command fills in each `new` and updates both versions. I wrote real ids only where another line has to point to them. This repository has no `package.json`, so run the command from the checkout that holds `agent-tools`:

```sh
TIERS=<workspace>/.agent/plans/tiers
pnpm agent-tools:build
pnpm agent-tools:plans --stamp --root tool-library="$TIERS"
git -C "$TIERS" add .
pnpm agent-tools:plans --root tool-library="$TIERS"
```

If the last command names an error, send it to me before you commit. Once both files are committed, the Implementer can start. This job waits for neither of the other two work plans and shares no file with them.

## What you should know

**The program does not enforce the limit in the code I can see.** `mayBorrow` is called only by its own test, and `src/desk/loan-page.ts` only writes a heading. After this change the member's page will say "of 5 tools at home", but nothing in `src/` will stop a sixth loan. That is equally true of a fourth loan today.

This does not hold up the change to five. If you want the program to refuse the loan, that is a separate job, and I can plan it when you say so.
