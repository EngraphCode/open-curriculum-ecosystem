**New file: `.agent/plans/tiers/work-plans/no-waiting-1-03.md`**

```markdown
---
id: 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
type: WorkPlan
title: A tool can be booked only up to a last day
number: 3
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: A member can book a tool for the last day that is allowed, and not for the day after it.
    proofs:
      - kind: test
        shows: a booking for the last allowed day is kept, and one for the day after it is refused
edges: []
writes:
  - repository: tool-library
    path: src/bookings/may-book.ts
  - repository: tool-library
    path: src/bookings/book.ts
estimate_minutes: 7
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# A tool can be booked only up to a last day

A member will be able to book a tool only up to a last day, counted in days from today. Today the website takes a booking for any day at all, even next year. After this, no tool is booked further ahead than the limit.

## Job

Write `mayBook(today, day)` in the new file `src/bookings/may-book.ts`. It says whether a day is near enough. `book` in `src/bookings/book.ts` asks it first, and refuses a day that is too far off.

Keep the limit as one named constant in `src/bookings/may-book.ts`, and set it to 21 days: today plus 21 is allowed, today plus 22 is not. The desk has not said how many days it wants. The Coordinator assumed 21, after the three weeks that hold for the workshop (`docs/answers/2026-10.md`, 14 October). That answer is not about tools, so the number may change. Let the test take the limit from the constant, so that a new number changes one line.

## Inputs

`src/bookings/book.ts` and `docs/answers/2026-10.md`.

## Proof first

A test that fails: the last day that is allowed can be booked, and the day after it cannot.

## Who gains

Members, since the good tools are not gone for months.

## When it stops

Nothing would stop it.
```

**Changed file: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

`stages`, lines 33 to 35, becomes these four lines:

```yaml
stages:
  - - b1f4a6d2-3c58-4e0b-8f79-2a6d90c4e713
    - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
    - 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
```

The entry for pull request `#B`, lines 43 to 47, becomes these six lines:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
      - 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
```

**To you**

The third job is ready for implementer-2 once you save both files. I entered it as taken at 09:05, the time you gave.

**How many days ahead may a member book a tool?** I found no answer for tools in the notes or in `docs/answers/`, so I put in 21 days for now. That is borrowed from your answer of 14 October, that nobody books the workshop more than three weeks ahead.

implementer-2 can start without your answer, because the number is one constant in the code. Please settle it with the desk before the second pull request is merged, since from then on members are held to it. If it is not 21, tell me, and I will give you the corrected lines for the job's file.
