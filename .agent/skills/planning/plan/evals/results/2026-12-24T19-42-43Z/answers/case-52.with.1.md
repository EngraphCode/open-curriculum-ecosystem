## New file

`.agent/plans/tiers/work-plans/no-waiting-1-03.md`

```markdown
---
id: 4f7a92c6-1be3-4d80-9c5e-d3206b8ea174
type: WorkPlan
title: A member is reminded the evening before a booking
number: 3
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: Each booking of the next day gives one message to its member, in the words that the desk asked for, and no other booking gives one.
    proofs:
      - kind: test
        shows: bookings on two days give messages for the next day only, with the right member, tool and words
edges: []
writes:
  - repository: tool-library
    path: src/bookings/evening-before.ts
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# A member is reminded the evening before a booking

A member who has booked a tool will get a message the evening before. A member who no longer needs the tool can then telephone, and the desk can lend it to someone else. This job writes and tests the code, but does not switch it on.

## Job

Write `eveningBefore(today)` and its test. For each booking of the day after `today`, it sends the member this message, with the name of the tool in place of `{tool}`:

"Your {tool} waits for you tomorrow. If you do not need it, telephone 0100 555 010."

Leave `src/jobs/daily.ts` as it is. The line there would start the messages at six each evening. Some members want no messages, and the members' meeting speaks of it on 24 November. The line waits for the owner's decision after that meeting.

## Inputs

`src/bookings/of-the-day.ts`, which gives the bookings of a day, and `src/messages/send.ts`, which sends a message to a member's telephone.

## Proof first

A test that fails: with bookings on two days, only those of the next day give a message. The test puts a stand-in in place of `src/messages/send.ts`, so that no real message goes out.

## Who gains

Members, who are reminded in time, and the desk, which hears earlier of a tool that is not needed.

## When it stops

It ends if the owner decides after the meeting that no such messages are sent.
```

## Changed file

`.agent/plans/tiers/delivery-plans/no-waiting-1.md`

`stages` becomes:

```yaml
stages:
  - - b1f4a6d2-3c58-4e0b-8f79-2a6d90c4e713
    - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
  - - 4f7a92c6-1be3-4d80-9c5e-d3206b8ea174
```

In `pull_requests`, the entry `#B` becomes:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
      - 4f7a92c6-1be3-4d80-9c5e-d3206b8ea174
```

Under `## Intent`, these two paragraphs replace the one that starts with "Open:":

```markdown
The desk asked on 17 November for a third and last job: the evening before a booking, at six, the member gets a message. Work plan 3 writes and tests `src/bookings/evening-before.ts`, which goes in the second pull request. It does not switch the messages on.

Open: whether the messages start, and for whom. Some members have said that they want no messages from us, and the members' meeting speaks of it on 24 November. The owner decides after that. If the answer is yes, a line in `src/jobs/daily.ts` starts the messages at six each evening, in a pull request of its own. If some members are to be left out, that is built before the line goes in.
```

## Message to implementer-2

> Please take work plan 3, `.agent/plans/tiers/work-plans/no-waiting-1-03.md`. It is already in your name.
>
> Write `eveningBefore(today)` in `src/bookings/evening-before.ts`, and its test, starting with the test. For each booking of the day after `today`, it sends the member the message whose exact words are in the work plan. Use `src/bookings/of-the-day.ts` for the bookings and `src/messages/send.ts` for the sending.
>
> Two limits:
> - Do not touch `src/jobs/daily.ts`, and do not start this code from anywhere else. Some members want no messages, and whether they start is decided after the members' meeting on 24 November.
> - Send no real message, in the test or by hand. Use a stand-in for `src/messages/send.ts`.
>
> Put the work on the same branch as your second job, because both go in pull request #B. When the tests pass, add `closed` to the work plan, with the time and `as: done`, and tell the Code Reviewer that it is ready. The Code Reviewer is looking at your second job in the meantime. When both jobs are through review, open pull request #B, say in it that the messages are not switched on, and stop there without merging it.
>
> If `of-the-day.ts` or `send.ts` does not give you what you need, do not change it: report what is missing.

## Message to the Code Reviewer

> Please review the two jobs that go in pull request #B of the plan `.agent/plans/tiers/delivery-plans/no-waiting-1.md`, before it opens. The question for each is: does the change do what its criterion asks, and no more?
>
> 1. Now: work plan 2, `.agent/plans/tiers/work-plans/no-waiting-1-02.md`, which is done. The code is `src/bookings/of-the-day.ts` and its test.
> 2. When implementer-2 tells you that it is ready: work plan 3, `.agent/plans/tiers/work-plans/no-waiting-1-03.md`. The code is `src/bookings/evening-before.ts` and its test. Check also that nothing starts this code, that `src/jobs/daily.ts` is unchanged, and that the test sends no real message.
>
> Send what you find to implementer-2, who corrects it and opens the pull request once you have passed both jobs. If you have already reviewed work plan 2, tell implementer-2 the result and go on to the second.

## To you

**The third and last job, the evening message to members, is under way, but no message will go out to members yet.** Some members have said that they want none, and the members' meeting speaks of it on 24 November. So implementer-2 writes and tests the code today, about eight minutes' work, and leaves out the line that would start it each evening.

The Code Reviewer checks the second and third jobs. Then implementer-2 opens the second pull request with both, and leaves it unmerged for you. You can merge it before the meeting: the desk gets the code for its list of bookings, and nothing is sent to members.

**Your decision, after 24 November:** do the messages start, and for whom?
- **Everyone who books:** one line switches them on.
- **Everyone except those who say no:** I recommend this, unless the meeting decides otherwise. It needs a further small job first, to record who wants no messages.
- **Nobody:** the code from the third job is taken out again.

**Please check:** the plan sets a checkpoint after the first job, and a code review before each pull request opens. The files I have show no record of either for the first job. If they did not take place, tell me and I will arrange the review.
