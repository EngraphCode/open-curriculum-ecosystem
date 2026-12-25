**New file: `.agent/plans/tiers/work-plans/send-the-list-at-switch-on.md`**

```markdown
---
id: e3f0b6d2-5a97-4c1e-9b84-27d61fa0c35e
type: WorkPlan
title: The desk's computer also sends the list of tools when it is switched on
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: When the desk's computer is switched on, at any hour, it sends the website the list of what is in and what is out, with the same three tries, ten minutes apart, as at six in the morning.
    proofs:
      - kind: test
        shows: A start at 08:30, after a six o'clock at which the computer was off, sends the list as the loans stand at 08:30. Where the first two tries fail, the third is made twenty minutes after the first, and there is no fourth.
  - id: "#c2"
    text: The list still goes out at six in the morning, with its three tries.
    proofs:
      - kind: test
        shows: With the computer on since the day before, the list is sent at six, and a failed try is repeated ten minutes later, up to three tries in all.
reviews:
  - perspective: Does the page get the right list again after a missed six o'clock, and did the work stop at that?
    reviewer: Reviewer, who built none of it
    moment: when the tests pass, before the change is merged
edges: []
writes:
  - repository: tool-library
    path: src/desk/nightly.ts
  - repository: tool-library
    search: the test file that covers src/desk/nightly.ts, or a new one beside it if there is none
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The desk's computer also sends the list of tools when it is switched on

The desk's computer will send the website its list of tools each time it is switched on, as well as at six in the morning. If it is off at six, the page now shows the day before until somebody sends the list by hand, and members come for tools that are out. The sending that runs at six will also run at each start, with a test that fails today.

## Job

1. Read `src/desk/nightly.ts`, and confirm that its code runs when the computer is switched on. If it does not, stop, as below.
2. Write the test for `#c1`, and see it fail. If no test covers `#c2`, write that one too: it should pass already.
3. At start, call the same sending that runs at six, with the same three tries.
4. Run the tests, and hand the work to the Coordinator for review.

## Inputs

- `docs/faults.md`, 19 November: the computer was unplugged on the evening before, so nothing was sent at six, and two members came for drills that had been lent on Wednesday.
- `docs/faults.md`, 3 September and 14 October: why the list goes at six, and why there are three tries, ten minutes apart. Both stay as they are.
- `docs/how-it-runs.md`: the loans are in a database on the desk's computer, and the website cannot reach it. So the desk's computer has to do the sending. By hand, it is `pnpm list:send`.

## Proof first

The test for `#c1` is written before the change, and fails on the code as it is: after a missed six o'clock, a start at 08:30 sends nothing.

## Who gains

- Members, who see the right list again once the desk's computer is on, and not only after the next six o'clock.
- Whoever is at the desk, who need not send the list by hand after the computer has been off.

## When it stops

- If the code in `src/desk/nightly.ts` is not run when the computer is switched on, so that a setting of the computer would have to change. That is outside `writes`: tell the Coordinator what starts the code.
- If the work passes ten minutes: finish what is in hand, and tell the Coordinator what is left.

## Settled here

- **It sends at every start, without asking whether six o'clock was missed.** The list sent by hand at nine on 19 November put the page right, so a sending outside six o'clock is safe, and a check would be one more thing to fail.
- **The three tries hold at a start too.** Just after it is switched on, the computer may not yet be on the network.
- **Each try reads the loans afresh,** so that a late try does not send an old list.
- **The estimate is implementer-2's own,** for the change with its test. No measured time of like work was found.
```

**Changed file: `docs/faults.md`**, line 11, the entry for 19 November, will stand as:

```markdown
- **19 November.** Two members came this morning for drills that were lent on Wednesday. Somebody had pulled the plug of the desk's computer yesterday evening to use the kettle, so the list did not go out. We sent it by hand at nine, and the page is right again. The computer is also to send the list whenever it is switched on: [the plan](../.agent/plans/tiers/work-plans/send-the-list-at-switch-on.md).
```

**Message to implementer-2**

> Please carry out `.agent/plans/tiers/work-plans/send-the-list-at-switch-on.md`. It is your own proposal of this morning: the desk's computer also sends the list of tools when it is switched on. The plan is marked as yours from 09:05Z, and you can start now.
>
> First check that the code in `src/desk/nightly.ts` really runs when the computer is switched on. I could not see the code. If it does not, stop and tell me what starts it. If anything else in the plan does not match the code, correct the plan and tell me.
>
> Change only `src/desk/nightly.ts` and its test. The plan and the changed entry for 19 November in `docs/faults.md` are not committed yet, so commit them before the code. If this checkout has `pnpm agent-tools:plans`, stage the plan and run it before that commit, and mend any error it names.
>
> When the tests pass, send me the commit and the test output, including the run where the new test failed. Do not merge: somebody who built none of it reviews it first.

**To you**

The repair is planned and given to implementer-2, who estimates eight minutes for the change and its test; the review comes after that. The desk's computer will send its list each time it is switched on, as well as at six. The repair needs no approval from you, because it only restores what the page already promised.

- **What it does not cover:** if the computer is off at six, the page stays wrong until somebody switches it on. A member who looks before then can still come for nothing.
- **What I could not check:** the code is not in this copy, so implementer-2 first confirms that the change can be made where they said. The plan has not been through the plans check either.
- **Once the change is on the desk's computer:** please have somebody switch it off and on once, and see that the list goes out. The tests cannot show that.

**One decision for you:** this is the third repair of the same fault, after 3 September and 14 October. Each time, the page depended on one computer at the desk being on and working at a set moment, and nobody knew the list had failed until members came for nothing.

Do you want a plan for removing that cause? I recommend it. It would be a new strategic plan under "Members get the tool they need without a wasted walk", because the earlier one, "Members know before they come", is closed. It would have to settle whether the loans move to where the website can read them, or whether something smaller is enough, such as the page showing how old its list is and a warning to you when none arrives. I have written nothing for it yet, and today's repair does not wait for your answer.
