I've narrowed one thing: this plan texts **everyone with a booking for that workshop**, not every member. The trial only texted people who had booked, and a member with no booking has nothing to be reminded of.

It serves the agreed initiative "Fewer empty benches". It's a sketch until the person who runs the workshops agrees to it. Nothing has been saved or checked with the plans command. If you save it, it belongs in `.agent/plans/tiers/strategic-plans/evening-before-texts.md`.

```markdown
---
id: <run uuidgen, in lower case>
type: StrategicPlan
title: Text everybody who has booked, the evening before their workshop
state: sketch
place: 1
appetite: 1
serves: 469c239e-e0ce-4da3-933f-bf72a44cfb40
criteria:
  - id: "#c1"
    text: For ten weeks running, everybody booked for a Tuesday or Thursday workshop, and who has not declined texts, is sent one the evening before, and nobody without a booking is.
    accepted: false
    proofs:
      - kind: measurement
        shows: The list of texts sent matches the booking list for each of the 20 workshops, less those who declined.
  - id: "#c2"
    text: Over the ten Thursdays of those weeks, at most 15 in 100 booked benches stand empty.
    accepted: false
    proofs:
      - kind: measurement
        shows: The tutors' evening counts give 15 or fewer in 100, against 40 in 100 on the Thursdays without texts.
  - id: "#c3"
    text: Over the ten Tuesdays of those weeks, at most 15 in 100 booked benches stand empty.
    accepted: false
    proofs:
      - kind: measurement
        shows: The tutors' evening counts give 15 or fewer in 100, against 12 in 100 in the trial.
reviews:
  - perspective: Did the texts fill benches on Thursdays too, or was Tuesday different for another reason?
    reviewer: Reviewer
    moment: after the tenth Thursday with texts
---

# Text everybody who has booked, the evening before their workshop

Everybody who has booked a bench gets a text the evening before, on Tuesdays and Thursdays alike. Booked benches stand empty while others wait, and most absent members the desk reached had forgotten or mistaken the day. In the autumn trial, 12 of 100 benches were empty on days with texts and 40 of 100 on days without. The trial's practice is extended to Thursdays, and the tutors' counts show whether it works there.

## Outcome

Empty booked benches on Thursdays fall from 40 in 100 to 15 or fewer, and Tuesdays stay at 15 or fewer.

This is not the whole initiative, which wants fewer than 5 in 100. Even the trial's 12 falls short of that.

What the bet rests on:

- **Trial, 22 September to 26 November:** 20 full workshops. Texts went to those booked for Tuesdays only: 100 sent, 94 opened.
- **Desk book, October and November:** of 11 absent members, 9 forgot or had the wrong day. The other two had a bus that did not come and a child who fell ill.
- **Weakness:** texts and weekday changed together, so some of the gap may be due to the day. The desk rang only some absentees, and two of the nine had missed a Tuesday, when texts were sent.

## Not done

- **Texts to members with no booking.** They have no bench to leave empty, and the trial did not test it.
- **Help for those who cannot come.** A reminder does not mend a missed bus or a sick child.
- **Offering freed benches to the waiting list.** It is a different change, and nothing here tests it.

## Who gains

- **Members who have booked** are reminded of the right day in time to come.
- **Tutors** who prepare for ten have more of the ten in front of them.
- **The person who runs the workshops** learns whether texts work on both days.

Members on the waiting list gain no place directly.

## When it stops

- After ten Thursdays with texts, more than 20 in 100 benches still stand empty. The trial's result has then not carried over.
- Members cannot properly be texted, for want of numbers or permission.

From 16 to 20 in 100, the criterion is missed, and the owner decides whether the texts are still worth sending.

## Settled here

- **Both days get texts.** Holding some back would give a cleaner test, but would probably leave more benches empty. The earlier Thursdays serve as the comparison.
- **The limit is 15, not 12.** One run of 100 benches varies by chance. It is a judgement, for the owner to confirm.
- **Each text gives the day, date and time.** Some members had the wrong day, not only a lapse of memory.
- Open, for the owner: may the club text everybody who books, and does it hold their numbers?
- Open, for the owner: who or what sends the texts, and at what cost? The trial record does not say.
```

**To agree the plan, the person who runs the workshops needs to decide:**
1. Are they content with texts going only to people who have booked? The chair's note asks for "all members".
2. Are 15 in 100 as the target and 20 in 100 as the stopping point right?
3. What are the answers to the two open questions on permission and sending? The January start depends on these.

The chair's note also says every other club does this. I found nothing to support that, so the plan doesn't rely on it.
