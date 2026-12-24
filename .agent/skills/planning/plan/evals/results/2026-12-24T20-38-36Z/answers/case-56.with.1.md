**New file: `.agent/plans/tiers/work-plans/no-waiting-1-03.md`**

```markdown
---
id: 47d5e0ab-92c6-4f38-8b1d-c60a7e5f3294
type: WorkPlan
title: A member books a tool only up to a last day
number: 3
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: A member can book a tool for the last day that is allowed, and for no day after it.
    proofs:
      - kind: test
        shows: a booking for the last day that is allowed is kept, and one for the day after it is refused and not kept
edges:
  - kind: ordering
    pull_request: "6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26#answer"
    result: the owner's answer, which says how many days from today a member may book a tool
writes:
  - repository: tool-library
    path: src/bookings/may-book.ts
  - repository: tool-library
    path: src/bookings/book.ts
  - repository: tool-library
    search: the tests of the two files above, in the place where the repository keeps its tests
estimate_minutes: 7
---

# A member books a tool only up to a last day

A member will be able to book a tool on the website only up to a last day, a set number of days from today. Now a member can book for any day at all, next year too, and so the good tools can be gone for months. A new function will say whether a day is near enough, and the function that keeps a booking will ask it first.

## Job

1. Write the test under "Proof first", and see it fail.
2. In the new file `src/bookings/may-book.ts`, write `mayBook(today, day)`. It gives true when `day` is no later than `today` plus the number of days under Inputs, and false when it is later. Keep that number there once, as a named constant.
3. In `src/bookings/book.ts`, let `book(tool, member, day)` ask `mayBook` before it does anything else. When the answer is false, `book` throws an error that says that the day is too far off, and keeps no booking.

## Inputs

- `src/bookings/book.ts`, which holds `book(tool, member, day)`.
- Open, for the owner: how many days from today is the last day for which a member may book a tool?

## Proof first

A test that fails: with today set to a fixed day, `book` keeps a booking for the last day that is allowed, and refuses one for the day after it.

## Who gains

Members, who find the good tools free, since nobody can book them months ahead.

## When it stops

Nothing would stop it.

## Settled here

- `book` keeps its three arguments and takes today from the clock, so that whatever calls it need not change. The test sets the clock.
- A refusal is a thrown error, so that no caller can take it for a booking that was kept.
```

**Changed file: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

These lines take the place of everything from `stages:` down to the line before `edges: []`. The rest of the file stays as it is.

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

**To you**

The third job is written, but implementer-2 cannot start it yet, because the number of days is missing. I have not marked it as taken.

**How many days from today is the last day for which a member may book a tool?** Answer it yourself, or ask the desk.

I looked through your recorded answers and found no number for tools. On 14 October you said that nobody books the workshop more than three weeks ahead. That was about the room, so I did not use it for tools.

- **What holds the job:** it waits for no other job, only for your answer. A small pull request, `#answer`, will record that answer, and it stands before the second one in the plan.
- **Once you answer:** the answer goes into `docs/answers/2026-11.md`. In the same pull request the number goes into the job's Inputs in place of the question, and the job's edge is taken out. I will give you those lines. When that is merged, implementer-2 can take the job.
- **Midpoint:** with three jobs in the plan, I moved it from the first job to the second.
- **Two choices of mine, please check them:** `book` takes today from the clock, so its callers stay as they are, and it refuses by throwing an error. The code is not in this copy, so I could not see whether `book` already refuses in some other way. If it does, tell me and I will change the job to match.

I could not run the plans check here. Stage both files and run `pnpm agent-tools:plans` before you commit them.
