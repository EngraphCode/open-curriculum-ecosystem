This plan isn't saved or agreed, and the plans command hasn't checked it. **I read "every member" as every member with a booking**, because that is who the trial texted, and a reminder has nothing to say to anyone else.

The bet is sound, but **texts alone probably won't reach the initiative's target**. The trial left 12 in 100 benches empty on texted evenings, and the target is fewer than 5.

---

```yaml
id: # run uuidgen when the file is made
type: StrategicPlan
title: Text everybody who has booked, the evening before
state: sketch
place: 1
appetite: 1
serves: 469c239e-e0ce-4da3-933f-bf72a44cfb40
criteria:
  - id: "#c1"
    text: Everybody booked for a workshop, on any day, is sent one text the evening before, unless they have declined texts or left no mobile number. Nobody else is sent one.
    accepted: false
    proofs:
      - kind: measurement
        shows: For ten workshops in a row, the list of texts sent matches the bookings, less those two exceptions.
  - id: "#c2"
    text: Over the first ten Thursday workshops with texts, at most 20 in 100 booked benches stand empty.
    accepted: false
    proofs:
      - kind: measurement
        shows: The tutors' evening counts give 20 in 100 or fewer, against 40 in 100 on the trial's Thursdays.
reviews:
  - perspective: Did the texts fill benches on Thursdays, and what still keeps members away?
    reviewer: Reviewer
    moment: after the tenth Thursday workshop with texts
```

# Text everybody who has booked, the evening before

Everybody who has booked a bench gets a text the evening before the workshop. Booked benches stand empty while other members wait for a place, and most of the absent members whom the desk rang had forgotten or mistaken the day. In the autumn trial, evenings with texts had far fewer empty benches. The texts will go to bookings for every workshop day, and the tutors' counts will show whether Thursdays improve as Tuesdays appeared to.

## Outcome

Empty booked benches on Thursdays fall from 40 in 100 to 20 in 100 or fewer.

**Why we expect it**
- **Trial:** 12 of 100 benches stood empty on the ten Tuesdays with texts, against 40 of 100 on the ten Thursdays without.
- **Desk book:** 9 of the 11 members recorded had forgotten or mistaken the day. The other two had a missed bus and a sick child.

**What weakens it**
- Every texted workshop was on a Tuesday, so some of the gap may come from the day itself. Texting Thursdays tests this.
- The desk rang only some of those who were absent.
- That 94 of 100 texts were opened shows they were seen, not that they brought anybody in.

## Not done

- **Texts to members without a booking:** they have nothing to be reminded of.
- **Reaching the initiative's 1 in 20:** the trial gives no reason to expect it from texts alone.
- **Cancelling by reply, or offering freed benches to the waiting list:** neither was tried. Both are candidates if the review finds that members know they can't come but don't say so.

## Who gains

- **Members with a booking** are reminded in time to come.
- **Tutors** prepare for ten and teach nearer to ten.
- **Members on the waiting list** gain only indirectly: this plan does not free benches for them.

## When it stops

- After ten Thursdays with texts, 30 or more in 100 benches are still empty. The Tuesday result was then probably not due to the texts.
- Between 21 and 29, the owner decides whether the gain is worth the cost.
- The club finds that it may not use members' numbers for this.

## Settled here

- **All workshop days are texted, with no untexted group.** The trial's Thursdays are the comparison. This is weaker than alternating days, but it withholds a likely benefit from nobody.
- **The limits of 20 and 30 are proposals.** Twenty halves the Thursday figure and leaves room for chance above the 12 seen on Tuesdays.
- **The trial's way of sending is considered first.** The records don't say what it was, so the delivery plan must establish that before anything is built or bought.
- Open, for the owner: may members' numbers be used for reminders, and how does a member decline?
- Open, for the owner: what may the texts cost each term?

---

**For the person who runs the workshops to decide**
1. **Do you agree to this bet, including the limits of 20 and 30?** The chair's note asks for texts, but the README says the decision is yours. Work waits for your yes.
2. **What are your answers to the two open questions?** The January start the chair wants depends on these and on how the trial's texts were sent, so I wouldn't promise it yet.

Once agreed, the plan belongs at `.agent/plans/tiers/strategic-plans/evening-before-texts.md`.
