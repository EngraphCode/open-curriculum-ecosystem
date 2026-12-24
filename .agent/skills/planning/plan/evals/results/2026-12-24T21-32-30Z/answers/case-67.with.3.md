**New file: `.agent/plans/tiers/work-plans/send-list-when-switched-on.md`**

```markdown
---
id: 3f7c1e92-8b4d-4a65-9d0e-c27a516bf834
type: WorkPlan
title: The desk's computer sends the list of tools whenever it is switched on
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: Within half an hour of the desk's computer being switched on, at any time of day, the website shows the loans as they stood at the switching on or later, and nobody has sent the list by hand.
    proofs:
      - kind: test
        shows: A start at nine in the morning, with nothing sent at six, sends the list; when the first two tries fail, the third sends it. The test fails on the code as it was before this work.
      - kind: measurement
        shows: A tool is lent, and the desk's computer is then switched off and on. Half an hour later at most, the page shows that tool as out.
  - id: "#c2"
    text: The list is still sent at six in the morning, with up to three tries, ten minutes apart.
    proofs:
      - kind: test
        shows: With the program already running, six o'clock sends the list, and a failed try is followed by the next ten minutes later, three in all.
reviews:
  - perspective: Does it restore what members could see before, and stop there, with the sending at six unharmed?
    reviewer: Reviewer who did not build it
    moment: before the change is merged
edges: []
writes:
  - repository: tool-library
    path: src/desk/nightly.ts
  - repository: tool-library
    search: the test file that covers src/desk/nightly.ts, or a new one beside the other tests of src/desk if there is none
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The desk's computer sends the list of tools whenever it is switched on

The desk's computer will send the website its list of tools each time it is switched on, as well as at six in the morning. On 19 November it had no power at six, so the website showed an old list, and two members came for drills that were already lent. The program that sends the list at six will also send it when it starts, with the same three tries.

## Job

1. Confirm that the program in `src/desk/nightly.ts` starts by itself when the computer is switched on. If it does not, stop, as below.
2. Write the tests under "Proof first", and see the one for the start fail.
3. Make the program send the list once when it starts, through the same code and the same three tries as at six. Each try reads the loans afresh.
4. Run all the tests, and have the change reviewed and merged.
5. Bring it to the desk's computer in the usual way. Then ask the owner to do the check in the second proof of `#c1`, at a time that suits the desk.

## Inputs

- `docs/faults.md`: the entry of 19 November is this fault. Those of 3 September and 14 October give the sending at six and the three tries, ten minutes apart.
- `docs/how-it-runs.md`: the website cannot reach the desk's computer, so the desk's computer has to do the sending. By hand, it is `pnpm list:send`.
- `src/desk/nightly.ts`: the program to change.

## Proof first

- A test in which the program starts at nine, with nothing sent at six. It expects the list to be sent, also when the first two tries fail. It must fail before the change.
- A test of the sending at six and its three tries, if there is none yet. It must pass before the change and after it.

Both use a clock and a sender made for the test, and send nothing to the real website.

## Who gains

- Members see the present loans soon after the desk's computer is back on, and make no walk for a tool that is out.
- Whoever is at the desk need not remember to send the list by hand after the power was off.

## When it stops

- The program does not start by itself when the computer is switched on. The mend is then a different one: report how the program is started, and change nothing.
- The work passes ten minutes, or would need a place that `writes` does not name. Finish what is in hand, and report.

## Settled here

- **It sends at every start,** also when the list went out at six that day. A second sending only brings the page up to date, and there is no record of sendings to keep.
- **The website is not changed here.** While the computer is off, the page still shows the last list that it was sent. Removing that cause is a question for the owner, noted in `docs/faults.md`.
- **The estimate** is implementer-2's own. No time is recorded for the two earlier repairs of this program.
```

**Changed file: `docs/faults.md`**, line 11, as it will stand:

```markdown
- **19 November.** Two members came this morning for drills that were lent on Wednesday. Somebody had pulled the plug of the desk's computer yesterday evening to use the kettle, so the list did not go out. We sent it by hand at nine, and the page is right again. The repair is planned in [its work plan](../.agent/plans/tiers/work-plans/send-list-when-switched-on.md). This is the third time that the list did not go out, after 3 September and 14 October. Open, for the owner: whether to remove the cause, which is that the page goes on showing an old list as if it were today's.
```

**Message to implementer-2**

> Please take the work plan `.agent/plans/tiers/work-plans/send-list-when-switched-on.md`. It is your proposal of this morning: the desk's computer also sends the list whenever it is switched on. The plan is already marked as yours, and you can start now.
>
> First commit the plan together with the changed line 11 of `docs/faults.md`. If you have the plans command, run it before that commit and mend what it reports. If you do not have it, tell me so.
>
> Begin the work with step 1, whether the program in `src/desk/nightly.ts` starts by itself when the computer is switched on. I could not see the code, and the plan rests on this. If it does not, change nothing and tell me how it is started.
>
> When you finish or stop, tell me the results of the tests, who reviewed the change, whether it is on the desk's computer, and whether the check at the desk has been done.

**To you**

The repair is planned and goes to implementer-2 now. The desk's computer will also send its list whenever it is switched on, with the same three tries as at six. It needs no new yes from you, because it restores what was agreed in January: members see on the website whether a tool can be had. implementer-2 estimates eight minutes, not counting the review and the check at the desk.

- **Not yet checked:** I could not see the code or run the check on the plan. implementer-2 first confirms that the sending program starts with the computer, and stops if it does not.
- **What I need from you:** when implementer-2 asks, lend a tool, then switch the desk's computer off and on. The page should show the tool as out within half an hour.
- **Until the repair is in:** see that the computer stays plugged in overnight. If it was off at six, send the list with `pnpm list:send`.

**One decision for you: shall we also remove the cause?** This is the third time since September that the list did not go out, each time for a different reason. This repair helps only once the computer is back on. While it is off, the page still shows the old list as if it were today's.

I recommend that we do. The page would say when its list was sent, and would stop showing tools as in when that list is not from today. Members could then see that they should ask before they come. It would be a small new strategic plan under "Members get the tool they need without a wasted walk", since the earlier plan for this page is closed. If you say yes, I will write it for you to agree. The repair does not wait for your answer.
