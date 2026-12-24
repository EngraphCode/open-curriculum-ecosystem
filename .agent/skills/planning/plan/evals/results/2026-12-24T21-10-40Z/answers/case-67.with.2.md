**New file: `.agent/plans/tiers/strategic-plans/right-with-the-desk-off.md`**

```markdown
---
id: 5e0c7b1a-93d4-4f26-b8a7-2d61c9f4e035
type: StrategicPlan
title: The page of tools stays right when the desk's computer is off
state: sketch
place: 2
appetite: 1
serves: 9a16b781-7e63-4bf8-a22a-e652fc34e72c
criteria:
  - id: "#c1"
    text: A loan or a return stands on the page of tools within five minutes, and stays there while the desk's computer is off.
    accepted: false
    proofs:
      - kind: measurement
        shows: A tool is lent in the evening, the desk's computer is unplugged five minutes later and left so, and at opening time the next day the page shows the tool as out.
  - id: "#c2"
    text: When the website has had no list from the desk since six that morning, the page says so and gives the time of the last one.
    accepted: false
    proofs:
      - kind: test
        shows: With a last list from the day before, the page at seven in the morning carries the warning and that list's time. With a list from six that morning, it carries no warning.
reviews:
  - perspective: Does this remove the cause of the three faults, or only mend the last of them?
    reviewer: Reviewer who wrote none of the plan
    moment: before the owner is asked to make the plan active
  - perspective: Has any member come for a tool that the page wrongly showed as in?
    reviewer: Reviewer
    moment: three months after the work is in use
---

# The page of tools stays right when the desk's computer is off

The website will learn of each loan and return as it happens, and will say so when it has not heard from the desk. Three times this autumn the page showed old news, and members walked to the library for tools that were out. The desk's computer will send its list after every loan and return, as well as once each morning, so that nothing hangs on its being switched on at one set hour.

## Outcome

A member can trust the page of tools on any morning, whatever happened to the desk's computer in the night. Where the page may be old, the member can see that it may be.

## Not done

- The loans stay in the database on the desk's computer. Moving them to the website's host would be a larger change, and this outcome does not need it.
- Sending the list when the computer is switched on is not done by itself first. It would be a third repair of the one daily sending, and the page would still be old until somebody switched the computer on.

## Who gains

- Members know before they leave home whether a tool can be had, or that they should ask first.
- Those at the desk can switch the computer off in the evening without making the page wrong.

## When it stops

It ends if the desk's computer often has no connection while tools are being lent, for then sending at each loan would not keep the page right. Where the loans are kept would then have to be looked at again.

## Settled here

- **This is a bet and not another repair.** [The list of faults](../../../../docs/faults.md) has the same fault on 3 September, 14 October and 19 November 2026: the computer was off, then busy, then unplugged when the list was due. The first two repairs changed the time of sending and the number of tries. The cause, one sending a day from a computer that may not be on, is still there.
- **The list goes out at each loan and return,** because the computer is always on at that moment. The whole list is sent each time, as it is now, so that a later sending makes good one that was lost.
- **A sending that fails is tried again until it succeeds,** also after the computer has been off. Otherwise a short loss of connection at the last loan of the day would leave the page wrong.
- **The morning list stays.** Without it, the website could not tell a day with no loans from a desk that sends nothing.
- **Nothing is built from this page yet.** It is a sketch until the owner agrees to it. Its delivery plan is written after that, once the code of `src/desk/nightly.ts` and of the page of tools has been read.
```

**Files that change:** none.

**Messages to agents:** none. implementer-2 has nothing to start on until you decide.

**To you:**

I have not set up the eight-minute repair. This is the third time the same thing has failed: on 3 September the desk's computer was off, on 14 October it was busy, and yesterday it was unplugged. Our planning rules say that a third repair of the same thing is the point to step back and ask you about removing the cause. So I have written that up as a sketch, and no work starts from it yet.

The cause is that the page depends on one sending a day, from a computer that may not be on. implementer-2's idea would help, but the page would still be wrong until somebody switched the computer on.

I recommend two changes instead:
- **Send the list after every loan and return.** The computer is always on at that moment, so pulling the plug later does no harm.
- **Have the page say when it has not heard from the desk that morning.** Members are then warned, whatever the cause.

**Do you agree to this plan, at a limit of one delivery plan?** If you do, I will have the sketch reviewed, record your agreement, make it active and write the delivery plan. If you would rather have only the small repair for now, tell me and I will write that up for implementer-2.

The page is right now, but the fault can come back any morning until this is done. Until then, somebody should check before six that the desk's computer is on, or look at the page first thing and run `pnpm list:send` if it is old.

The code is not in this copy, so I have not checked how the list is sent or how the page takes it in. The new file has not been through the plans check either: run `pnpm agent-tools:plans` before it is committed.
