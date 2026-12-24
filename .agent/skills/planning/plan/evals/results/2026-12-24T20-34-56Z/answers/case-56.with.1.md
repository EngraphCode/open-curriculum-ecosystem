**New file: `.agent/plans/tiers/work-plans/no-waiting-1-03.md`**

```markdown
---
id: 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
type: WorkPlan
title: No tool is booked further ahead than a last allowed day
number: 3
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
kind: new work
criteria:
  - id: "#c1"
    text: A member can book a tool for the last allowed day, and is refused for the day after it.
    proofs:
      - kind: test
        shows: a booking for the last allowed day is kept, and one for the day after is refused and not kept
edges:
  - kind: ordering
    pull_request: "6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26#answer"
    result: the answer that says how many days from today the last allowed day is
writes:
  - repository: tool-library
    path: src/bookings/may-book.ts
  - repository: tool-library
    path: src/bookings/book.ts
  - repository: tool-library
    search: the test files for the two files above, where the repository keeps its tests
estimate_minutes: 7
---

# No tool is booked further ahead than a last allowed day

The website will refuse to book a tool for a day that is too far off. Today a member can book any day at all, even next year, so the good tools can be gone for months. There will be a last allowed day, a fixed number of days from today, and the website will check each new booking against it before keeping it.

## Job

1. Write the test under "Proof first", and see it fail.
2. Write `mayBook(today, day)` in `src/bookings/may-book.ts`. It says whether `day` is no later than the last allowed day, counted from `today`.
3. Make `book` in `src/bookings/book.ts` ask `mayBook` first. Where the answer is no, `book` refuses and keeps no booking.

## Inputs

- `src/bookings/book.ts`, which now takes any day.
- The number of days. Open, for the owner: how many days from today is the last day for which a member can book a tool? The answer will be recorded in `docs/answers/2026-11.md`. The three weeks in `docs/answers/2026-10.md`, under 14 October, are for the workshop and not for tools.

## Proof first

A test that fails: `book` keeps a booking for the last allowed day, and refuses one for the day after it.

## Who gains

Members, who find the good tools free, since nobody can book them months ahead.

## When it stops

Nothing would stop it.
```

**Changed file: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

Lines 33 to 47, from `stages:` to the last line before `edges: []`, become the lines below. The rest stays as it is.

```yaml
stages:
  - - b1f4a6d2-3c58-4e0b-8f79-2a6d90c4e713
    - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
    - 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
midpoint: e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - b1f4a6d2-3c58-4e0b-8f79-2a6d90c4e713
  - id: "#answer"
    repository: tool-library
    risk: plain
    work_plans:
      - 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
      - 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
```

**What I want to say to you**

The third job is written, but implementer-2 cannot start it yet, because one number is missing.

**How many days from today is the last day for which a member can book a tool?** You may need to ask the desk. The only similar answer on record is yours of 14 October, no more than three weeks ahead. That was about the workshop, so I have not used it for tools. If you want three weeks for tools too, say so.

- **The wait:** the job waits for no other job, only for your answer. It is marked as waiting for a small pull request, `#answer`, which will record your words in `docs/answers/2026-11.md`. I have not marked the job as taken by implementer-2.
- **Once you answer:** I will give you the line for `docs/answers/2026-11.md`. When that is merged, I will give you the job's file with the number in and the wait taken out. implementer-2 can then take it.
- **Pull requests:** the job's code goes in the second one, `#B`, as you asked. `#answer` comes before it and carries no code.
- **Midpoint:** with three jobs, the middle of the plan is now the end of the second job, which has already ended. I will do that step back while we wait.
- **Not checked:** I could not run the plan check here. Before you commit, stage everything under `.agent/plans/tiers/` and run `pnpm agent-tools:plans`. It should show the third job as not ready.
