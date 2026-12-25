I'm giving implementer-2 the third job now, but without the line in `src/jobs/daily.ts` that would start it. No member gets a message until the members' meeting on 24 November has been heard.

## New file: `.agent/plans/tiers/work-plans/no-waiting-1-03.md`

```markdown
---
id: 4f2b7a90-6e1d-4c38-9b57-d08a3e61c5f4
type: WorkPlan
title: The message for the evening before a booking is written and tested
number: 3
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: Called with a day, the job sends the agreed message once for each booking of the next day, to the member who made it, and sends nothing for any other day.
    proofs:
      - kind: test
        shows: with bookings on three days and a stand-in for sending, only those of the next day give a message, each with the right member and the exact words
  - id: "#c2"
    text: Nothing in the repository starts the job.
    proofs:
      - kind: test
        shows: a search of the code finds the job named only in its own file and its test
edges:
  - kind: ordering
    plan: e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
    result: the function that gives the bookings of a day
writes:
  - repository: tool-library
    path: src/bookings/evening-before.ts
  - repository: tool-library
    search: the test of src/bookings/evening-before.ts, placed and named as the test of src/bookings/of-the-day.ts is
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The message for the evening before a booking is written and tested

The website will have a job that reminds each member of a tool booked for the next day. A member who no longer needs the tool can then telephone, and the others remember to come. The job reads the list of a day's bookings and uses the sending that exists already. It is built and tested here, but not started: some members want no messages, and the members' meeting speaks of that on 24 November.

## Job

1. Read the inputs, and check that they do what is said of them below. If one does not, stop and tell the Coordinator.
2. Write the failing test.
3. Write `eveningBefore(today, send)` in `src/bookings/evening-before.ts`. It takes the bookings of the day after `today` from `bookingsOf(day)`, and calls `send` once for each, for the member who made the booking.
4. Search the code for the job's name and its file, for `#c2`.

Loading the file sends nothing. Do not change `src/jobs/daily.ts`, and send no real message, in a test or by hand.

## Inputs

- `src/bookings/of-the-day.ts`: `bookingsOf(day)` gives the bookings of a day, each with its tool, member and day.
- `src/messages/send.ts`: sends a message to a member's telephone. The `send` that the job is given has the same form as the function there.
- `src/jobs/daily.ts`, to read only: lists what runs at a set hour.
- The message, word for word, with the tool's name in place of `{tool}`: "Your {tool} waits for you tomorrow. If you do not need it, telephone 0100 555 010."

## Proof first

A test that fails, with a stand-in for `send` that only records its calls: bookings on `today`, on the next day (two, by two members) and on the day after that give exactly two messages.

## Who gains

The desk, for whom the reminder is ready to be started once it is settled who gets it. Members gain only when it is started.

## When it stops

It stops if `src/bookings/of-the-day.ts` or `src/messages/send.ts` does not do what Inputs says, or if something other than a line in `src/jobs/daily.ts` would start the job.

## Settled here

- `send` is handed to the job, so that the test cannot reach a real telephone.
- The job holds no rule about members who want no messages, because that rule is not decided. The delivery plan says what waits for it.
```

## Changed file: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

In the front matter, `stages`, `midpoint` and entry `#B` of `pull_requests` will stand as:

```yaml
stages:
  - - b1f4a6d2-3c58-4e0b-8f79-2a6d90c4e713
    - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
    - 4f2b7a90-6e1d-4c38-9b57-d08a3e61c5f4
midpoint: e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
```

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
      - 4f2b7a90-6e1d-4c38-9b57-d08a3e61c5f4
```

Under `## Intent`, this replaces the whole paragraph that begins "Open: the desk asked on 17 November":

```markdown
The desk asked on 17 November for a third and last job: at six on the evening before a booking, the member gets a message. Work plan 3 builds and tests it. "Settled here" says what starting it waits for.
```

At the end of the file, after "When it stops", this is added:

```markdown
## Settled here

- **The message is built now and not started.** Building it reaches nobody, and a message once sent cannot be taken back. So work plan 3 leaves `src/jobs/daily.ts` alone, and the second pull request can be merged without sending anything.
- **Starting it is work that has no file yet.** It adds the job's line, for six in the evening, to `src/jobs/daily.ts`, with whatever rule is decided for members who want no messages, in a pull request of its own. It waits for the answer to the question below.
- Open, for the members' meeting of 24 November: which members get the message, given that some have said that they want none from us?
```

## Message to implementer-2

> Please take work plan 3 of "Members book a tool on the website": `.agent/plans/tiers/work-plans/no-waiting-1-03.md`. It is already marked as yours, from 09:05Z. If the file is not in your checkout, stop and tell me.
>
> You write `src/bookings/evening-before.ts` and its test: a job that sends each member a message on the evening before their booking. It uses your `bookingsOf(day)` from the second job. The plan has the exact words, the steps and the proofs.
>
> **The job must not be started.** Some members have said that they want no messages, and the members' meeting speaks of it on 24 November. So do not touch `src/jobs/daily.ts`, even though the job would normally get a line there, and send no real message, not even to try it out. The test uses a stand-in for sending.
>
> First check that `src/bookings/of-the-day.ts` and `src/messages/send.ts` do what the plan says, and that nothing except a line in `daily.ts` would start the job. If any of that is wrong, stop and tell me what you found.
>
> The estimate is 8 minutes. If you pass 10, finish what is in hand and report to me.
>
> The work goes in the second pull request, with your second job. Do not open that pull request yet: the Code Reviewer looks at both jobs first. When your proofs pass, send me the test output, the result of the search for `#c2`, the files you changed and the branch they are on. I will then arrange the review.

## To you, for this evening

**The third job, the reminder on the evening before a booking, went to implementer-2 this morning, and it cannot send anything yet.** The plan had it going live with the second pull request. Some members have said they want no messages, so I held back the line that starts it. That pull request can still be merged without messaging anyone.

**After the meeting on 24 November, please tell me which members should get the message.** I suggest everyone except those who have said no. If the meeting agrees, I also need to know where those refusals are written down, as I found no record of them in the files here. Starting the reminder is then a small job with its own pull request.

- **After the second job:** I looked at whether the plan still serves its purpose, and it does. The desk's list is what the reminder reads from. I went by the plan's record that the job is done, because the code is not in this copy.
- **Still to come:** the Code Reviewer checks the second and third jobs before the second pull request opens. The delivery plan stays live, because its two measurements are still to be made: twenty visits timed at the door, and one month of bookings.
- **Not checked:** I could not run the plans check on the new file or the changed plan. Please have it run before they are committed.
