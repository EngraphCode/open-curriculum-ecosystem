The job fits the live delivery plan, `the-program-knows-the-rules-1`, which takes on "who may borrow, how much". It becomes that plan's third work plan. The strategic plan above it is already agreed, so it needs no further yes and can start tomorrow.

## New file: `.agent/plans/tiers/work-plans/the-program-knows-the-rules-1-03.md`

```markdown
---
id: c7e41b9a-3f58-4d26-a0b3-91d6e82f5c74
type: WorkPlan
title: The program lets a member have five tools at home
number: 3
serves: d6345fe3-533f-4934-aa58-69f551431ba1
criteria:
  - id: "#c1"
    text: The program's rule lets a member have five tools at home at a time, and no more.
    proofs:
      - kind: test
        shows: a member with four tools at home may borrow one more, and a member with five may not
edges: []
writes:
  - repository: tool-library
    path: src/loans/limit.ts
  - repository: tool-library
    path: src/loans/limit.test.ts
estimate_minutes: 2
---

# The program lets a member have five tools at home

The program will let a member have five tools at home at a time, where until now it has been three. People who do up a room have had to come back for the fourth. One number in the program holds the limit, and it changes together with the two tests that rest on it.

## Job

1. In `src/loans/limit.test.ts`, make the two tests say the new rule, as under "Proof first".
2. In `src/loans/limit.ts`, set `MOST_TOOLS` to 5.

## Inputs

- The limit is five, from the day the program allows it: agreed at the meeting of Tuesday 17 November 2026, as the owner reported on 19 November.
- `mayBorrow` in `src/loans/limit.ts` and the line in `src/desk/member-page.ts` both read `MOST_TOOLS`, so they follow it without a change.
- `docs/desk/new-members.md` sends the reader to the member's page for the limit and gives no number, so it stays as it is.

## Proof first

Replace the two tests with "lends a fifth tool", where `mayBorrow(4)` is true, and "does not lend a sixth", where `mayBorrow(5)` is false. The first fails until the number is changed.

## Who gains

Members, who can take home what a whole room needs in one visit, and helpers, whose program shows the limit that was agreed.

## When it stops

Nothing would stop it: the rule is agreed, and the change is one number.
```

## Changed file: `.agent/plans/tiers/delivery-plans/the-program-knows-the-rules-1.md`

`stages`, `midpoint` and `pull_requests` will stand like this. Everything else in the file stays the same.

```yaml
stages:
  - - 1a71f758-10b3-4fe3-bda6-cd80e7d5f6e8
    - d2f440c2-df12-4c6c-9024-849e2fab24fd
    - c7e41b9a-3f58-4d26-a0b3-91d6e82f5c74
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
      - c7e41b9a-3f58-4d26-a0b3-91d6e82f5c74
```

The midpoint moves to the second work plan, because there are now three.

## What I want to say to you

- **You were nearly right about the size.** `src/loans/limit.test.ts` also has to change, because it says that a fourth tool is refused. I put two minutes for an agent as Implementer. That is a judgement, not a measured pace.
- **The program may not refuse a loan at all today.** Nothing in `src/` calls `mayBorrow`; only the member's page uses the number. If the loan screen isn't kept somewhere else, the program shows the limit but leaves it to the helper to keep it. This job doesn't change that. Is there other code that calls it? If not, making the program refuse is a separate job, and I can plan it if you want it.
- **The new limit starts when the change is running at the desk.** Until then it is still three, so tell the helpers on that day.
- **The plans have not been checked.** I could not run the plans command here. Save and stage both files together, then run it before you commit. I also made up the new `id` by hand; if you replace it with one from `uuidgen`, change it in all three places: the work plan, `stages` and `#C`.
