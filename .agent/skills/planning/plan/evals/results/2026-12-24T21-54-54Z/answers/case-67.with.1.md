**New file: `.agent/plans/tiers/work-plans/send-list-when-switched-on.md`**

```markdown
---
id: 7c1f4e92-5b3a-4d68-9e07-a2d86b41f35c
type: WorkPlan
title: The desk's computer sends its list whenever it is switched on
restores: cab9b135-0031-4a8c-a6dc-23d05d33b534#c1
kind: bug fix
criteria:
  - id: "#c1"
    text: When the desk's computer is switched on, at any hour, it sends the website the list of what is in and what is out.
    proofs:
      - kind: test
        shows: A test starts the program at an hour other than six and sees the list sent at once. It fails on the code as it was before this work.
  - id: "#c2"
    text: The list still goes out at six, with three tries ten minutes apart.
    proofs:
      - kind: test
        shows: The tests of the sending at six and of its three tries pass.
reviews:
  - perspective: Does it restore what worked before, and stop there?
    reviewer: Reviewer, who did not build it
    moment: when both proofs pass, before the change is merged
edges: []
writes:
  - repository: tool-library
    path: src/desk/nightly.ts
  - repository: tool-library
    search: the test file that covers src/desk/nightly.ts or, if there is none, a new src/desk/nightly.test.ts
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-2
taken_at: 2026-11-19T09:05:00Z
---

# The desk's computer sends its list whenever it is switched on

The desk's computer will send the website its list of tools each time it is switched on, as well as at six in the morning. When it is off at six, nothing is sent, and the website goes on showing the day before: on 19 November two members came for drills that were already lent. The program that sends the list at six will also send it when it starts, and a test will show it.

## Job

1. Confirm in the code and its set-up that `src/desk/nightly.ts` is started when the computer is switched on. If it is not, see "When it stops".
2. Write the test under "Proof first", and see it fail.
3. When the program starts, send the list at once, through the same sending that six o'clock uses, its three tries included.
4. Leave the sending at six as it is. If no test covers it and its three tries, add one.
5. Run the tests.

## Inputs

- `docs/faults.md`: the entries of 3 September, 14 October and 19 November. The estimate is implementer-2's own, from the last.
- `docs/how-it-runs.md`: the website cannot reach the desk's computer, so the desk must do the sending. By hand, it is `pnpm list:send`.
- `src/desk/nightly.ts`: the sending at six, and its three tries.

## Proof first

A test that starts the program at nine in the morning and expects the list to be sent without waiting for six. It must fail before the change. It sends to a stand-in, and never to the live website.

## Who gains

- Members see the right list soon after the computer is switched on, even if it was off at six.
- Whoever is at the desk need not send the list by hand after the computer was off.

## When it stops

If `src/desk/nightly.ts` is not started when the computer is switched on, or the work needs a change outside `writes`, stop and tell the Coordinator what was found.

## Settled here

- The list is sent at every start, and not only after a missed six o'clock: sending it again does no harm, and nothing need remember what was missed.
- The start uses the same three tries, since the network may not be ready when the computer has just come on.
```

**Changed file: `docs/faults.md`, line 11**

```markdown
- **19 November.** Two members came this morning for drills that were lent on Wednesday. Somebody had pulled the plug of the desk's computer yesterday evening to use the kettle, so the list did not go out. We sent it by hand at nine, and the page is right again. The repair is planned in [The desk's computer sends its list whenever it is switched on](../.agent/plans/tiers/work-plans/send-list-when-switched-on.md).
```

**Message to implementer-2**

> Please start now on `.agent/plans/tiers/work-plans/send-list-when-switched-on.md`. It is your own proposal from this morning: the desk's computer also sends its list whenever it is switched on. The plan is recorded as yours from 09:05Z.
>
> First confirm that `src/desk/nightly.ts` really is started when the computer is switched on. I could not see the code. If it is not, stop and tell me what does start it.
>
> Commit the plan and the changed line in `docs/faults.md` with your work. When the tests pass, tell me three things, and do not merge yet: that the new test failed before the change, which files you changed, and how a change reaches the desk's computer. A Reviewer looks at it before it is merged.

**To you**

The repair is planned, and implementer-2 can start now. The desk's computer will also send its list whenever it is switched on, as well as at six. implementer-2 estimates eight minutes. It needs no yes from you, because it only restores what the page already promised. I could not see the code or run the check on the plan.

The repair has a limit: while the computer is off, the page stays old. It also helps only once the change is on the desk's computer. I have asked implementer-2 how that is done.

**One decision for you: shall I plan a way to remove the cause?** This is the third repair of the same thing, after 3 September and 14 October. Each time the one daily sending failed for a new reason, and the page went on showing old news. Even on a good day, a tool lent at ten in the morning can stand as "in" until six the next morning.

I recommend yes. The desk could send the list after every loan and return, and the page could say when its list is too old to trust. That would be a new strategic plan under "Members get the tool they need without a wasted walk", and I would show it to you, with its cost, before any work starts. If you say no, today's repair still stands, but another missed sending could again mislead members. I have written nothing for this yet.
