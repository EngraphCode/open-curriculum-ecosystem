I've written the plan file for the third and last job and given the job to implementer-2.

## New file: `.agent/plans/tiers/work-plans/no-waiting-1-03.md`

```markdown
---
id: 4f7a2c90-6b1e-4d83-9c25-e08b5a7d13f6
type: WorkPlan
title: A member is reminded the evening before a booking
number: 3
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: At six in the evening, a message goes out for each booking of the next day, to the member who made it, and for no other booking.
    proofs:
      - kind: test
        shows: with bookings on two days, only those of the next day give a message, in the agreed words, and the job is listed for six in the evening
edges: []
writes:
  - repository: tool-library
    path: src/bookings/evening-before.ts
  - repository: tool-library
    path: src/jobs/daily.ts
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# A member is reminded the evening before a booking

A member who has booked a tool will get a message on their telephone at six in the evening on the day before. It reminds them to fetch the tool, and tells them which number to telephone if they do not need it.

## Job

Write the job that takes the bookings of the next day and sends the member of each one this message, with the name of the tool in place of `{tool}`:

"Your {tool} waits for you tomorrow. If you do not need it, telephone 0100 555 010."

Add its line to `src/jobs/daily.ts`, for six in the evening.

## Inputs

- `src/bookings/of-the-day.ts` gives the bookings of a day.
- `src/messages/send.ts` sends a message to a member's telephone.
- `src/jobs/daily.ts` lists what runs at a set hour.

## Proof first

A test that fails: of bookings for tomorrow and for the day after, only those for tomorrow give a message. The test puts a stand-in in place of `src/messages/send.ts`, so that no member gets a message from it.

## Who gains

Members, who do not forget their booking, and the desk, which hears of a tool that is not needed.

## When it stops

Nothing would stop it.
```

## Changed file: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

`stages` will read:

```yaml
stages:
  - - b1f4a6d2-3c58-4e0b-8f79-2a6d90c4e713
    - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
    - 4f7a2c90-6b1e-4d83-9c25-e08b5a7d13f6
```

Pull request `#B` will read:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
      - 4f7a2c90-6b1e-4d83-9c25-e08b5a7d13f6
```

The one item under `## Settled here` will read:

```markdown
- The third and last job is in `.agent/plans/tiers/work-plans/no-waiting-1-03.md`. It sends the member a message at six on the evening before a booking, and goes in the second pull request.
```

## Message to implementer-2

> Please do the third and last job of "Members book a tool on the website". It is yours from now. Its plan is `.agent/plans/tiers/work-plans/no-waiting-1-03.md`, and has the exact words of the message to send.
>
> The job sends each member who has a tool booked for tomorrow a message at six this evening, and so on each day. Write `src/bookings/evening-before.ts` and its test, and add the job's line to `src/jobs/daily.ts`. Start with the failing test. Use a stand-in for `src/messages/send.ts` in it, and do not run the job against real members: their telephones would get the message. Check which time zone `src/jobs/daily.ts` uses, since six means six at the library.
>
> Put the work on the same branch as your second job, `no-waiting-1-02.md`, because the two share a pull request. When the tests pass, ask the Code Reviewer to review both jobs against their plans, with this question: "Does the change do what its criterion asks, and no more?" Open the pull request once the review has passed. Do not merge it: the person who runs the library's software will decide that this evening.
>
> Then report the time at which you finished the job, the result of the tests, what the Code Reviewer said, and the link to the pull request. If something stops you, or you cannot reach the Code Reviewer, leave the work on the branch and report that instead.

## To you

The last job of the booking plan is now with implementer-2. It sends members a message the evening before a booking, and the plan puts it at about eight minutes. The Code Reviewer then reviews it with the second job, and implementer-2 opens one pull request for both.

**For you to do this evening**

- **Decide whether to merge that pull request.** I asked implementer-2 not to merge it, because once it is live, real members get messages at six each evening. Before you merge, please check that 0100 555 010 is the right number and that someone answers it.
- **Send me implementer-2's report.** I will then close the job in the plan and write to the Reviewer, who has to say whether a member can now do what the plan's title says.

**A possible gap:** none of the three plans mentions a page on the website where a member makes a booking, or a screen where the desk sees the list. They only name the code behind them. I can't see the code from here, so these may already exist. If they don't, members can't book yet, and the plan needs another job before it can end. Do you know whether they exist?

The plan's two measurements also remain: twenty visits timed at the door, and one month of bookings. Both can start only when members are booking on the website.
