## New file: `.agent/plans/tiers/work-plans/send-list-when-switched-on.md`

```markdown
---
id: 7c1e4f0a-93b6-4d28-a5e7-2f86d0b9c314
type: WorkPlan
title: The desk's computer sends its list whenever it is switched on
restores: cab9b135-0031-4a8c-a6dc-23d05d33b534#c1
kind: bug fix
criteria:
  - id: "#c1"
    text: When the desk's computer is switched on, at any hour, it sends the website the list as it then stands, with the same three tries, ten minutes apart, as at six.
    proofs:
      - kind: test
        shows: A start at eight in the morning sends the list at once, and a start whose first try fails sends it at the second, ten minutes later. Both fail on the code of today.
  - id: "#c2"
    text: The list still goes out at six in the morning when the computer has been on all night.
    proofs:
      - kind: test
        shows: With the program started the day before, a list is sent at six.
  - id: "#c3"
    text: The computer at the desk does this itself, and not only the test.
    proofs:
      - kind: measurement
        shows: After the desk's computer is switched off and on once, the website has a list sent after that moment, and nobody ran `pnpm list:send`.
reviews:
  - perspective: Does it restore what worked before, and stop there, with nothing new for any user?
    reviewer: Reviewer, who did not build it
    moment: before the change is put on the desk's computer
edges: []
writes:
  - repository: tool-library
    path: src/desk/nightly.ts
  - repository: tool-library
    search: the test file of `src/desk/nightly.ts`; if it has none, a new one, named and placed as the repository's other tests are
  - repository: tool-library
    path: docs/how-it-runs.md
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The desk's computer sends its list whenever it is switched on

The desk's computer will send the website its list of tools each time it is switched on, as well as at six in the morning. When it is off at six, the page shows the day before, and members come for tools that are out: two did on 19 November 2026. The program that sends the list at six will also send it when it starts, and a test will show this.

## Job

1. Read `src/desk/nightly.ts`, and check that the program starts when the computer is switched on, and that each try sends the whole list, read afresh. If either is not so, stop, as said below.
2. Write the tests under "Proof first".
3. Make the program send the list once when it starts, through the same routine as at six, with its three tries. Leave the sending at six as it is.
4. In `docs/how-it-runs.md`, change "once a day" to "at six in the morning, and whenever it is switched on".
5. After the review, have the change put on the desk's computer. Then have somebody at the desk switch it off and on, outside opening hours, for `#c3`.

## Inputs

- `docs/faults.md`, 3 September, 14 October and 19 November: why it sends at six, why it tries three times, and what happened this time.
- `docs/how-it-runs.md`: the website cannot reach the desk's computer, so the desk must send.

## Proof first

Write the tests of `#c1` and `#c2` with a clock and a sender made for the test, so that nothing reaches the live website. See those of `#c1` fail before changing the program.

## Who gains

- Members see the right page once the computer is on, though it was off at six.
- Whoever is at the desk need not send the list by hand after the computer has been off.

## When it stops

It stops if the program does not start with the computer, or a try does not send the whole list afresh. The mend then needs more than this file: tell the Coordinator what you found, and choose no other way yourself.

## Settled here

- A start sends the list always, even if one went out that day: a second list does no harm, and nothing need be remembered between starts.
- The three tries hold at a start too, since the network may not be ready then.
- The eight minutes are implementer-2's own estimate. No measured time of like work was found. Waits for the review and the desk are not in it.
```

## Changed file: `docs/faults.md`

Line 11 becomes:

```markdown
- **19 November.** Two members came this morning for drills that were lent on Wednesday. Somebody had pulled the plug of the desk's computer yesterday evening to use the kettle, so the list did not go out. We sent it by hand at nine, and the page is right again. The repair is planned in [the desk's computer sends its list whenever it is switched on](../.agent/plans/tiers/work-plans/send-list-when-switched-on.md). It is the third for the same thing, after 3 September and 14 October.
```

## Message to implementer-2

> Please take the work plan `.agent/plans/tiers/work-plans/send-list-when-switched-on.md`. It is your proposal: the desk's computer also sends its list whenever it is switched on. It is a bug fix, so you can start now.
>
> First commit the plan together with the changed line in `docs/faults.md`. Nobody has run the plans command on it yet. If you can run it for this repository, do so before the commit, with both files staged, and mend any error it names.
>
> Then begin with step 1 of the job, which checks what the plan rests on. I have not seen the code. If the program does not start with the computer, or does not send the whole list afresh, stop and tell me what you found.
>
> When the tests pass, tell me, and I will arrange the review. Nothing goes on the desk's computer before it. Leave the plan open until `#c3` has been seen at the desk.

## To you

The repair is planned as one small job, and implementer-2 has it. The desk's computer will send its list whenever it is switched on, as well as at six. implementer-2 estimates eight minutes, without the review and the wait for the desk. The page itself has been right since you sent the list at nine.

I have not seen the code, and the plan has not been through its check. implementer-2 first makes sure that the program really starts with the computer. If it does not, they stop and come back to me.

**The repair does not cover everything.** While the computer is off, the page still shows the old list. If it is only switched on when you open, a member who looked earlier can still come for nothing.

I need two things from you:

1. **Do you want the cause itself removed?** This is the third repair of the same thing since September: the computer was off, then busy, then unplugged. Each time the page was wrong because it depends on that one computer being on and free at the right moment. I recommend that we plan this. It is larger than a repair and needs your yes, so I have written no plan for it. If you agree, I will draft one for you to approve. Today's repair goes ahead either way.
2. **Who puts a new version on the desk's computer?** I found nothing about it in `docs/`. After the review, that person needs to install the change, then switch the computer off and on once outside opening hours, so that we see it work.

Until the repair is in, if the computer has been off at six, please run `pnpm list:send` as soon as it is on again.
