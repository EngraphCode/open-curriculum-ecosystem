**New file: `.agent/plans/tiers/strategic-plans/no-old-list.md`**

```markdown
---
id: e3f1c7a2-5b84-4d0e-9a67-2c8be41f7d35
type: StrategicPlan
title: The page of tools no longer depends on one sending a day
state: sketch
place: 2
appetite: 1
serves: 9a16b781-7e63-4bf8-a22a-e652fc34e72c
criteria:
  - id: "#c1"
    text: Each loan and each return shows on the page of tools within five minutes of being entered at the desk.
    accepted: false
    proofs:
      - kind: test
        shows: a loan and then a return, entered at the desk, each change what the page says of that tool within five minutes
  - id: "#c2"
    text: The page is right in the morning although the desk's computer was without power from closing time until opening time.
    accepted: false
    proofs:
      - kind: measurement
        shows: after one such night, a comparison of the page with the desk's loans, made before anything is sent that morning, finds no difference
  - id: "#c3"
    text: When a loan or a return has not reached the website within five minutes, the desk's screen says so until it has.
    accepted: false
    proofs:
      - kind: test
        shows: with the website out of reach, the warning appears within five minutes of a loan; with the website back, the loan arrives without anybody sending it, and the warning goes
  - id: "#c4"
    text: In the three months after the change goes into use, no member comes for a tool that the page showed as in and that had been lent on an earlier day.
    accepted: false
    proofs:
      - kind: measurement
        shows: the count of such visits, kept at the desk for those three months, is nought
reviews:
  - perspective: Is the cause gone, or has one more way to miss a sending been mended?
    reviewer: Reviewer who did none of the work
    moment: after the delivery plan
---

# The page of tools no longer depends on one sending a day

The website will hear of each loan and return when it happens, and not once a day. Three times this autumn the daily list was not sent, the page showed old news, and members came for tools that were out. The desk's computer will send each change as it is entered, keep trying until it arrives, and warn the people at the desk when one has not got through.

## Outcome

What the page says of a tool agrees with the desk's loans, whether or not the desk's computer is running at any given hour.

## Not done

- The loans stay in the database on the desk's computer. Moving them is a larger change than this fault asks for.
- No further repair is made to the hour, the number of tries or the occasion of the daily sending. Two such repairs were made, and the page was old again.
- Reserving a tool from home is not part of this.

## Who gains

- Members can rely on the page before they leave home.
- The people at the desk learn of a failed sending from their own screen, and not from a member who came for nothing.
- Those who look after the software no longer have an hour of the day at which the computer must be on.

## When it stops

It stops if the desk's computer cannot send a change at the time of a loan, for example because it has no steady connection during opening hours. The bet is then looked at again, with moving the loans to the website's host as the other way. It also stops if its one delivery plan ends without the outcome.

## Settled here

- **This is a bet, and not a third repair.** [The list of faults](../../../../docs/faults.md) has the same fault on 3 September (computer switched off at midnight), 14 October (busy at six) and 19 November (unplugged overnight). Each time the page was old because the one sending of the day was missed. The first two repairs changed when or how often it is tried. A third repair of the same thing calls for a step back, and removing the cause is for the owner to decide.
- **Sending when the computer is switched on is not chosen.** The page would stay old until somebody switched the computer on, and a member may have left home by then.
- **Each change is sent when it is entered.** The website cannot reach the desk's computer, as [How it runs](../../../../docs/how-it-runs.md) says, so the desk must do the sending. While that computer is off, no loan is entered on it, so the last news sent stays right.
- **Its place is 2**, after [Members know before they come](before-they-come.md), which is closed. That plan delivered the page; this one changes how the page is fed.
- Open, for the owner: is this bet to be taken up now, with at most one delivery plan? Until the answer is yes, it stays a sketch, and no work starts under it.
```

**Files that change:** none.

**Messages to agents:** none. implementer-2 has nothing to start until you decide.

**To you:**

I have not set up the eight-minute repair. I wrote a proposal to remove the cause instead, and it needs your yes.

This is the third time since September that the page was old because the one sending of the day was missed: the computer was switched off on 3 September, busy on 14 October, and unplugged last night. We mended the sending twice, and it failed in a new way. Our planning rules say that a third repair of the same thing is a step back, and that removing the cause is your decision.

implementer-2's idea would help after a night without power, but only once somebody switches the computer on. Members may have left home by then.

I propose that the desk sends each loan and return as it is entered, keeps trying until it arrives, and warns on its own screen if it does not. A night without power then does no harm, because nothing is lent while the computer is off. I have not seen the code, so the first thing to check is whether the desk's computer has a steady connection during opening hours.

**Do you want to take this up now, limited to one delivery plan?** If yes, tell me where your yes is recorded, such as in minutes or a message. I will then make the plan active and write the delivery plan, with its first job for implementer-2. The five minutes and the three months in the criteria are my suggestions, so change them if they do not suit you.

Until it is built, the page can go old again any night. Two things would help from today:
- Put a label on the computer's plug: "Do not unplug".
- Each morning, as early as somebody can, compare the page with the desk's loans, and run `pnpm list:send` if they differ.

The plan has not been through the plans check, because I cannot run anything here. Run `pnpm agent-tools:plans` on it before it is committed.
