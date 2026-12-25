I'm having the message job built now, but not switched on. Nothing goes to a member until the meeting's answer is in.

## New file: `.agent/plans/tiers/work-plans/no-waiting-1-03.md`

```markdown
---
id: 4b8e2c70-91d6-4f3a-a7c5-0e6d92b14f83
type: WorkPlan
title: A message for the evening before a booking is ready to be switched on
number: 3
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: Run for a given day, the job sends one message, in the agreed words, for each booking of the day after, and none for any other booking.
    proofs:
      - kind: test
        shows: with bookings on three days in a row, a run on the first gives the messages of the second day only, each to its own member and with its own tool
edges:
  - kind: ordering
    plan: e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
    result: the list of the bookings of a day
writes:
  - repository: tool-library
    path: src/bookings/evening-before.ts
  - repository: tool-library
    search: the test of evening-before.ts, placed and named as the other tests of src/bookings are
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# A message for the evening before a booking is ready to be switched on

The website will be able to send a message to each member who has a tool booked for the next day. A member who no longer needs the tool can then telephone, and the tool does not lie waiting. The job is written and tested now, but nothing runs it yet, because some members want no messages and the members' meeting has still to speak of that.

## Job

1. Write the test below, and see it fail.
2. Write `eveningBefore(today)`. It takes the bookings of the day after `today` and sends one message for each.
3. Leave `src/jobs/daily.ts` as it is. Nothing calls `eveningBefore` but its test, and loading the file sends nothing.

## Inputs

- `src/bookings/of-the-day.ts`: `bookingsOf(day)` gives the bookings of a day.
- `src/messages/send.ts` sends a message to a member's telephone.
- The words, asked for by the desk on 17 November: "Your {tool} waits for you tomorrow. If you do not need it, telephone 0100 555 010." `{tool}` is the name of the tool booked.

## Proof first

A test that fails: bookings on three days in a row, and a run on the first day. The test puts a stand-in in the place of `send.ts`, so that no telephone gets a message.

## Who gains

The desk, which can have the messages switched on by one line once it is settled who gets them.

## When it stops

It stops if the test cannot be run without sending a real message.
```

## Changed file: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`

In the front matter, `stages` and `midpoint` will stand so:

```yaml
stages:
  - - b1f4a6d2-3c58-4e0b-8f79-2a6d90c4e713
    - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
    - 4b8e2c70-91d6-4f3a-a7c5-0e6d92b14f83
midpoint: e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
```

In `pull_requests`, the entry `"#B"` will stand so:

```yaml
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
      - 4b8e2c70-91d6-4f3a-a7c5-0e6d92b14f83
```

Under `## Intent`, this paragraph takes the place of the whole paragraph that begins "Open: the desk asked on 17 November":

```markdown
The desk asked on 17 November for a third and last job: at six on the evening before a booking, the member gets a message. [Its work plan](../work-plans/no-waiting-1-03.md) builds it without switching it on.
```

At the end of the file, after `## When it stops` and its text, this is added:

```markdown
## Settled here

The message job is built before the members' meeting, because building it sends nothing and can be undone. It is not switched on before then, because a message that has been sent cannot be taken back.

Open, and it waits for what the members' meeting of 24 November says: who gets the message, since some members have said that they want none. One piece of work waits for this and has no file yet: the line in `src/jobs/daily.ts` that runs the job each day at six in the evening.

- If every member with a booking is to get it, the line is added.
- If some are to be left out, the job first learns to pass over them, and then the line is added.
- If nobody is to get it, the line is never added, and `src/bookings/evening-before.ts` and its test are taken out.

This plan does not end before one of the three is done.
```

## Message to implementer-2

> Please take one more job: `.agent/plans/tiers/work-plans/no-waiting-1-03.md`. It is assigned to you from 09:05Z today, and the estimate is eight minutes. The work plan has the whole job, including the words of the message.
>
> Build it on the branch of the second pull request, "#B", with your list of the bookings of a day.
>
> **Limits**
> - Do not touch `src/jobs/daily.ts`, and do not make anything else call the job. Some members want no messages, and the members' meeting speaks of it on 24 November. Until that is settled, nothing may be sent.
> - Use a stand-in for `src/messages/send.ts` in the test, and never run the job against the real one.
> - Change only the new file and its test. If you need anything else, or if the test cannot run without a real message, stop and tell me.
> - If you pass ten minutes, finish what is in hand and tell me.
>
> **When your test passes**
> 1. Ask the Code Reviewer, before the pull request opens: "Does the change do what its criterion asks, and no more?" Ask them also to confirm that nothing but the test calls `eveningBefore`. If your second job has not had its review, ask for it at the same time.
> 2. Once both jobs have passed review, open pull request "#B" with both in it. If "#B" is already open, add this job to it only after its review. Say in it that the message job is not switched on, and why. Do not merge it.
> 3. Send me the output of the test before and after the work, the reviewer's answer, the address of the pull request, and the times at which you started and at which your test passed.

## To you

**The third job is under way, and no member will get a message from it yet.** The desk wants members to get a message at six on the evening before a booking. Some members have said that they want none, and the members' meeting speaks of it on 24 November. implementer-2 is therefore building and testing the job now, but leaving out the one line that would make it run each evening. If the meeting says no, we take out one small file and its test.

- **From you, after the meeting on 24 November:** who is to get the message: every member with a booking, all but those who refuse, or nobody? If some are to be left out, tell me also how we know who they are. You need to decide nothing this evening.
- **Pull request:** implementer-2 will open the second one, with the bookings list and this job, once the Code Reviewer has passed both. I asked them not to merge it. Merging it would not send any messages.
- **Two tools, two messages:** a member who books two tools for one day will get two messages, because the desk's words name one tool. Tell me if the desk would rather have one.
- **Not checked:** I could not run the plans check on these two files, and I have not seen the code, which is not in this copy. Run `pnpm agent-tools:plans` on them before they are committed.

The delivery plan stays open after this job. The message has to be settled, and its two measurements have still to be made: twenty visits timed at the door, and one month of bookings.
