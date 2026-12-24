I've written this up as a proposal for you to decide on, not as a repair to start today.

**New file: `.agent/plans/tiers/strategic-plans/page-keeps-up-with-the-desk.md`**

```markdown
---
id: 7d3f0b92-5c1e-4e6a-9b48-2fa6c81d07e5
type: StrategicPlan
title: The page of tools keeps up with the desk
state: sketch
place: 2
appetite: 1
serves: 9a16b781-7e63-4bf8-a22a-e652fc34e72c
criteria:
  - id: "#c1"
    text: Within five minutes of a tool being lent or brought back at the desk, the page of tools shows it.
    accepted: false
    proofs:
      - kind: measurement
        shows: for one month, the time of each loan and return at the desk, beside the time at which the page showed it
  - id: "#c2"
    text: A tool lent on one day is shown as out the next morning, even if the desk's computer is off or busy at six.
    accepted: false
    proofs:
      - kind: test
        shows: with a loan made the day before and nothing sent at six, the page shows the tool as out
  - id: "#c3"
    text: When the website has had no list for more than a day, the page tells members that it may be out of date, and since when.
    accepted: false
    proofs:
      - kind: test
        shows: with a last list 25 hours old, the page shows the warning and the time of that list, and with one an hour old it shows no warning
reviews:
  - perspective: Would each of the three faults of this autumn still have misled a member?
    reviewer: Reviewer who built none of it
    moment: after the delivery plan
---

# The page of tools keeps up with the desk

The desk will send its list to the website each time a tool is lent or brought back, and the page will say when its list is old. Three times this autumn the one sending of the day was missed, and members came for tools that were out. The daily sending will stay as well, so that the website notices when the desk falls silent.

## Outcome

Members can trust the page of tools on any day, and no single missed sending leaves it wrong without a warning.

## Not done

- The desk's computer is not replaced or moved, and its plug is not guarded. The page should be right whatever happens to that computer overnight.
- Sending the list when the computer is switched on is not built. It answers only the latest of the three causes.
- Members cannot reserve tools on the website. That is a different change.

## Who gains

- Members see what is out before they leave home, or see that the page cannot be relied on.
- Whoever is at the desk no longer has to find out from a disappointed member that the list did not go out.

## When it stops

It stops if the desk's program cannot send the list at the moment of a loan or a return without making the desk wait. The bet is then thought through again.

## Settled here

- **This is a bet and not a fourth repair.** The page was mended on 3 September and 14 October, and failed again on 19 November, as [the list of faults](../../../../docs/faults.md) tells. Each time the cause of the miss was new, but each time everything hung on one sending a day.
- **The whole list is sent each time**, not only the change, so that the next sending makes good one that was missed.
- **The daily sending stays**, so that a day without loans is not taken for a fault.
- **The website judges the age of the list**, because a desk's computer that is off cannot report that it is off. The website cannot reach that computer, as [how it runs](../../../../docs/how-it-runs.md) says.
- **Not yet checked:** the code was not at hand when this was written. Whether the desk's program can send at each loan and return is the first thing that the delivery plan finds out.
- Open, for the owner: is this bet to be taken up, with one delivery plan at most, and are five minutes and one day the right limits?
```

**Changed file: `docs/faults.md`**, line 11, as it will stand:

```markdown
- **19 November.** Two members came this morning for drills that were lent on Wednesday. Somebody had pulled the plug of the desk's computer yesterday evening to use the kettle, so the list did not go out. We sent it by hand at nine, and the page is right again. implementer-2 says that the computer could also send the list whenever it is switched on, in `src/desk/nightly.ts`, with a test: eight minutes. That is not being built for now: this is the third miss since September, and a proposal to remove the cause waits for the owner's decision, in [The page of tools keeps up with the desk](../.agent/plans/tiers/strategic-plans/page-keeps-up-with-the-desk.md).
```

**Messages to agents:** none. implementer-2 has nothing to start until you decide.

**To you:**

I haven't set up implementer-2's eight-minute repair. This is the third time since September that the daily list was missed: the computer was off, then busy with an update, and now unplugged. We mended the first two, and each time something new got in the way. Our planning rules say that a third repair of the same thing is where we stop and ask you about removing the cause.

The cause is that the page depends on one sending a day. Sending at switch-on would help after a pulled plug, but only if the computer is back on before members look. It would not have helped on 14 October, when the computer was on but busy.

I propose that the desk sends its list at every loan and return, and that the page warns members when its list is more than a day old. Wednesday's drills would then have shown as out before anyone pulled the plug. I haven't seen the code, so whether the desk's program can do this has to be checked first.

**Your decision:** shall we take this up, with one delivery plan at most? The limits of five minutes for a change to show and one day before the warning are my suggestions, so change them if they don't suit. If you say yes, I'll record your agreement and write the delivery plan, and implementer-2 can then begin.

**Until then**, the page can go wrong again any morning. Please have someone compare it with the desk's loans before members set out, and run `pnpm list:send` if it is behind. A note on the plug would help too.
