**New file: `.agent/plans/tiers/work-plans/send-list-at-switch-on.md`**

```markdown
---
id: 5e0c7d42-91ab-4f36-b8d7-2c64fa19e083
type: WorkPlan
title: The desk's computer sends the list of tools whenever it is switched on
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: When the desk's computer is switched on, at any hour, it sends the website the list of what is in and what is out, without waiting for six in the morning.
    proofs:
      - kind: test
        shows: with the start set after six, the list is sent once at the start; the same test fails on the code as it was before the mend
  - id: "#c2"
    text: The list still goes out at six in the morning, with up to three tries, ten minutes apart.
    proofs:
      - kind: test
        shows: a test of the sending at six and of its three tries passes after the mend
reviews:
  - perspective: Does it restore what worked before, and stop there?
    reviewer: Reviewer, who did not build it
    moment: before the pull request is merged
edges: []
writes:
  - repository: tool-library
    path: src/desk/nightly.ts
  - repository: tool-library
    search: the test file of src/desk/nightly.ts, or a new one placed and named as the repository's other tests are
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The desk's computer sends the list of tools whenever it is switched on

The desk's computer will send the website its list of tools each time it is switched on, as well as at six in the morning. On 19 November two members came for drills that were already lent: the computer had been unplugged the evening before, so nothing was sent at six, and the page showed an old list. The program that sends the list at six will also send it when it starts, and a test will show that it does.

## Job

1. Check that the program in `src/desk/nightly.ts` starts by itself when the computer is switched on. If it does not, stop, as below.
2. Write the tests under "Proof first".
3. In `src/desk/nightly.ts`, send the list once when the program starts, through the same sending that is used at six, with its three tries. Leave the sending at six as it is.
4. Run the tests, and open a pull request that says what they showed before and after the mend.

## Inputs

- `docs/faults.md`, the entries of 3 September, 14 October and 19 November: what failed, and the two earlier mends in the same file.
- `docs/how-it-runs.md`: the website cannot reach the desk's computer, so the desk's computer has to send.
- `src/desk/nightly.ts`: the sending at six, and its three tries, ten minutes apart.

## Proof first

A test that starts the program after six and expects one sending of the list. It fails before the mend. If no test covers the sending at six and its three tries, write that one too; it passes both before and after.

## Who gains

- Members see today's list on the website once the desk's computer is on again, also when it was off at six.
- Whoever is at the desk need not send the list by hand after the computer has been off.

## When it stops

It stops if the program does not start by itself when the computer is switched on, or if the mend needs a change outside the places in `writes`. Implementer-2 then reports what was found, and the plan is changed before any more is built.

## Settled here

- **The sending at start uses the same three tries,** because the network may not be ready just after the computer is switched on.
- **No check of whether today's list has gone already.** Sending the current list again does no harm, and a check would be one more thing to fail.
- **The cause stays.** While the computer is off, the page still shows an old list. This is the third repair of the same thing, so removing the cause is a question for the owner and no part of this job.
- **The estimate is implementer-2's own,** from `docs/faults.md`, and includes the test.
```

**Changed file: `docs/faults.md`, line 11, as it will stand**

```markdown
- **19 November.** Two members came this morning for drills that were lent on Wednesday. Somebody had pulled the plug of the desk's computer yesterday evening to use the kettle, so the list did not go out. We sent it by hand at nine, and the page is right again. The mend is planned in [The desk's computer sends the list of tools whenever it is switched on](../.agent/plans/tiers/work-plans/send-list-at-switch-on.md).
```

**Message to implementer-2**

> Please carry out `.agent/plans/tiers/work-plans/send-list-at-switch-on.md`. It is given to you from 2026-11-19T09:05:00Z, and it is the mend you proposed: the desk's computer also sends the list whenever it is switched on.
>
> First commit the plan and the changed line in `docs/faults.md`, by themselves. If this repository has a command that checks plans, run it before that commit and mend any error it names.
>
> Then start with step 1 of the job, whether the program starts by itself when the computer is switched on. I could not check that, because the code is not in my copy. If it does not, stop and tell me what you found.
>
> When the tests pass, open the pull request and send me its address, with what the tests showed before and after the mend. Do not merge it: a Reviewer who did not build it reads it first.

**To you**

The repair is planned as one small job and given to implementer-2, who puts it at eight minutes. The desk's computer will send the list whenever it is switched on, as well as at six. The repair needs no new agreement from you, since it restores what was accepted under "Members know before they come".

- **Not checked yet:** I have not seen the code or run a check on the plan. implementer-2 first makes sure that the program starts by itself with the computer, and stops if it does not.
- **Review:** somebody other than implementer-2 has to read the change before it is merged. I know of no free Reviewer, so please name one.
- **After it is installed:** switch the desk's computer off and on once, and see that the list arrives. The tests cannot show that.

**One question for you: shall we also remove the cause?** This is the third time since September that the list did not go out and members came for nothing (3 September, 14 October, 19 November). Each mend covers one more way to miss the sending. But while the computer is off, the page still shows an old list as if it were today's.

I recommend yes, beginning with the page itself: it would say when its list was sent, and warn members when that was not today. That works even when the desk's computer is off. It would be a new strategic plan under "Members get the tool they need without a wasted walk", because the earlier one is closed. I have written no file for it, and the repair does not wait for your answer.
