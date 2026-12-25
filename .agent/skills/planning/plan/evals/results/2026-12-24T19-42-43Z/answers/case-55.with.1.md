**New file: `.agent/plans/tiers/work-plans/no-waiting-1-03.md`**

```markdown
---
id: 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
type: WorkPlan
title: A member books a tool at most three weeks ahead
number: 3
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: A tool can be booked for any day up to 21 days from today, and for no later day.
    proofs:
      - kind: test
        shows: a booking 21 days ahead is kept, and one 22 days ahead is refused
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

# A member books a tool at most three weeks ahead

A member will be able to book a tool for a day at most three weeks from today. Today the website takes a booking for any day at all, even next year. It will refuse a day that is further off.

## Job

Write `mayBook(today, day)` in the new file `src/bookings/may-book.ts`. It says whether `day` is at most 21 days after `today`. `book` in `src/bookings/book.ts` asks it first, and refuses a day that is too far off.

## Inputs

`src/bookings/book.ts`, and the answer of 14 October in `docs/answers/2026-10.md`, which sets the three weeks.

## Proof first

A test that fails: a drill can be booked for the day 21 days from today, and not for the day after it.

## Who gains

Members, since the good tools are not gone for months.

## When it stops

Nothing would stop it.
```

**Changed file: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

`stages`, with one line added at the end:

```yaml
stages:
  - - b1f4a6d2-3c58-4e0b-8f79-2a6d90c4e713
    - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
    - 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
```

The entry `#B` under `pull_requests`, with one line added at the end:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
      - 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
```

**To you**

The third job is in the plan, and implementer-2 can start once you have saved both files. I entered them as having taken it at 09:05.

The last day for booking is 21 days from today. The desk gave no number, but you did on 14 October, about the paper book: "nobody puts their name down for a tool more than three weeks ahead, or the good saws are gone until summer." I took the same limit for the website. If you want another one there, tell me and I will change the job.

The limit applies only to new bookings. Any that members have already made for a later day stay as they are, unless you want them dealt with too.

The second pull request now waits for this job as well.
