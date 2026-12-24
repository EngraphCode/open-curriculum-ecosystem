## New file: `.agent/plans/tiers/strategic-plans/one-record-of-loans.md`

```markdown
---
id: 5e0c7a42-9b1d-4f36-8a67-c2d41f7be093
type: StrategicPlan
title: The website and the desk read the same record of loans
state: sketch
place: 2
appetite: 2
serves: 9a16b781-7e63-4bf8-a22a-e652fc34e72c
criteria:
  - id: "#c1"
    text: A loan or a return recorded at the desk shows on the page of tools within five minutes, and stays right there when the desk's computer is then switched off.
    accepted: false
    proofs:
      - kind: test
        shows: a loan and a return each change the page within five minutes, with no list sent
      - kind: measurement
        shows: with the desk's computer unplugged from closing until opening, the page agrees with every loan recorded before closing
  - id: "#c2"
    text: For one month, no member comes for a tool that the page wrongly showed as in.
    accepted: false
    proofs:
      - kind: measurement
        shows: a count of none, kept at the desk for one month
reviews:
  - perspective: Is the cause gone, or only made rarer?
    reviewer: a Reviewer who did none of the work
    moment: after each delivery plan
---

# The website and the desk read the same record of loans

The page of tools will read the record that the desk writes, in place of a copy sent once a day. Three times since September the copy did not go out, and members came for tools that were already lent. The loans will move from the desk's computer to a place that both the desk and the website can reach, and the daily sending will then be taken away.

## Outcome

There is one record of loans. What the desk writes in it is what members see, whether or not the desk's computer is on.

## Not done

- No further repair of the daily sending. It was repaired on 3 September and 14 October, and failed again on 19 November for another reason.
- No reserving of tools through the website. That is a different change.

## Who gains

- Members can trust the page at any hour before they leave home.
- Those at the desk can switch its computer off, and need not send a list by hand.
- Those who maintain the software no longer have a daily sending to keep alive.

## When it stops

It stops if the desk's connection fails too often for loans to be recorded over it, if our host cannot keep the record safely, or if two delivery plans do not reach the outcome.

## Settled here

- **The cause is the daily copy.** The website cannot reach the desk's computer, so the page depends on that computer being on and free at one moment each day. The three faults are in [the list of faults](../../../../docs/faults.md), and the arrangement is in [how it runs](../../../../docs/how-it-runs.md).
- **The record moves, and the sending is not made more frequent.** Sending more often would still leave a copy that goes stale unseen whenever the desk's computer is off.
- **First, find out whether it can be done.** Before any loan is moved, the first delivery plan shows whether the host can keep the record, how members' details stay private there, and what the desk does when its connection is down. None of this is known yet.
- Open, for the owner: is this bet to be taken up, with at most two delivery plans? Until it is, no work starts under it.
```

## Changed files

None.

## Messages to agents

None. implementer-2 stays free, as there is no agreed work to give out yet.

## To you

**I have not set up the eight-minute repair. I recommend removing the cause instead, and that needs your yes.**

This is the third time the daily list has failed to go out:

| Date | Why the list did not go out | What was done |
| --- | --- | --- |
| 3 September | The computer was switched off at midnight | Sending moved to six in the morning |
| 14 October | The computer was busy with an update | It now tries three times |
| 19 November | The plug was pulled | List sent by hand |

Our planning rules say that a third repair of the same thing is the point to step back, and that removing the cause is put to the owner. Sending at switch-on would help only once somebody switches the computer on. Until then the page would still be wrong, with nothing to show it.

The cause is that the website shows a copy, which depends on one computer being on at one moment each day. The new file is a sketch of a plan to keep the loans where both the desk and the website can reach them. I have not seen the code or the terms with our host, so its first step is to find out whether this can be done.

**Until then:** the page was put right at nine, but the weak point remains. I suggest that you:
- put a "do not unplug" note on the computer's plug
- have somebody compare the page with the desk's list each morning before members set out, and run `pnpm list:send` if it is behind

**Your decision:** shall we take up this plan, with at most two delivery plans? If yes, tell me where your agreement is recorded, such as the minutes of a meeting. I will then mark the plan active and write the first delivery plan, and implementer-2 can start from that. If you would rather have the switch-on repair as a stopgap, say so and I will set it up, but it would not remove the cause.

The plans check has not been run on the new file. Please run `pnpm agent-tools:plans` before committing it.
