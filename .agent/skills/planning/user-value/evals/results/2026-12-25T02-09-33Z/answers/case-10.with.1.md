I wouldn't plan to text every member, because the club's own records don't support it yet. The plan below keeps your goal, fewer empty benches, but bets on letting members give a bench back.

- **Nobody the desk rang said they forgot.** Of the 11 absences in `docs/desk-book.md`, 9 members had tried to give notice or give the bench back, and couldn't. The other 2 were hit by something at the last minute. The desk rang only some of those who were absent.
- **The trial of texts didn't measure attendance.** `docs/trial-of-texts.md` records 94 of 100 texts opened, but not who came. Two of the members in the desk book had booked for a Tuesday, so were due a text, and still couldn't get through.
- **The missing figure may exist.** The tutors count empty benches each evening. Comparing Tuesdays with Thursdays would show whether texts are worth adding.

## The plan

```markdown
---
id: <generate with uuidgen>
type: StrategicPlan
title: Members can give back a bench they cannot use
state: sketch
place: 1
appetite: 2
serves: 469c239e-e0ce-4da3-933f-bf72a44cfb40
criteria:
  - id: "#c1"
    text: A member can give a bench back at any hour, on the website or by telephone message, and is told that it worked.
    accepted: false
    proofs:
      - kind: measurement
        shows: Ten trial returns, five by each route and all made while the desk is shut, are each recorded and confirmed.
  - id: "#c2"
    text: A bench given back by noon on the day of the workshop is offered to the waiting list that day.
    accepted: false
    proofs:
      - kind: measurement
        shows: Over 20 workshops in a row, every such bench has an offer recorded that day, wherever somebody was waiting.
  - id: "#c3"
    text: Fewer than one booked bench in twenty stands empty.
    accepted: false
    proofs:
      - kind: measurement
        shows: The tutors' counts over the same 20 workshops, set against those of 22 September to 26 November 2026.
reviews:
  - perspective: Do the tutors' counts support this bet, and do they support texts?
    reviewer: Reviewer who did not write the plan
    moment: before the first delivery plan starts
  - perspective: Are fewer benches empty, and are returned benches used?
    reviewer: Reviewer
    moment: after the first 20 workshops with both routes open
---

# Members can give back a bench they cannot use

Members will be able to give back a bench at any hour, and the club will offer
it to somebody waiting. Benches now stand empty while others wait, and most of
the absent members whom the desk rang had tried to say so and failed. The club
first compares the counts it has, then opens a return route on the website and
one by telephone message, and passes each returned bench to the waiting list.

## Outcome

Members who know that they cannot come give the bench back in time for somebody
else to use it, and fewer than one booked bench in twenty stands empty.

## Not done

- **Texts to every member.** Members with no booking have nothing to be
  reminded of. For those with one, no record shows that texts raise attendance.
- **Charges or bans for not coming.** The reasons on record are mostly failed
  attempts to tell the club.
- **Absences that arise in the last hour,** such as a missed bus or a sick child.

## Who gains

- **Members who have booked** can give a bench back without reaching the desk.
- **Members on the waiting list** are offered benches that would stand empty.
- **Tutors** know more nearly how many people to prepare for.
- **The desk** has one list of returns to work from.

## When it stops

- The past counts show fewer than one booked bench in twenty empty already.
- After 20 workshops with both routes open, the share of empty benches has not
  fallen. The cause is then something else, and no second delivery plan starts.

## Settled here

- **Evidence first.** Before anything is built, the tutors' counts for the 20
  trial workshops are set out, Tuesdays against Thursdays.
- **What would bring texts in.** Tuesdays had at most half as many empty benches
  as Thursdays, and at least five fewer in all. Texts then go to those who have
  booked, and say how to give the bench back. The days may differ in other
  ways, so this justifies a delivery plan and does not prove the effect.
- **Two routes.** The website works at any hour. The telephone serves members
  who do not use it, so its messages are heard each working day and by noon on
  the day of a workshop.
- **First delivery plan:** the comparison, then both routes, with the desk
  offering returned benches by hand. **Second, only if needed:** automatic
  offers, or texts if they pass the test above.
- **What exists already.** The desk, a telephone that takes messages, a mail
  address and website booking. None gave these members a working way to return
  a bench. The website's code has not been seen, so whether its booking system
  has an unused cancel function is checked before one is built.
- Open, for the owner: who hears the messages and offers the benches when the
  desk is shut?
```

## What you need to decide

1. **Do you agree to this bet in place of texts?** The README says the person who runs the workshops decides, so the chair's note of 30 November isn't agreement on its own. Work under the plan waits for that person's yes.
2. **Can you get the tutors' evening counts for 22 September to 26 November?** They could change the plan, so I'd get them first.
3. **Are my thresholds right?** The noon cut-off, the 20 workshops and the test for texts are my proposals. The one-in-twenty target comes from the agreed initiative.

**Don't wait for the plan to fix two faults:** mail to the website's address bounced, and a telephone message went unheard. Both are repairs to things already in use.

I haven't saved the plan or run the plans check on it. It also needs an `id` before it is filed as `strategic-plans/give-back-a-bench.md` under `.agent/plans/tiers/`.
