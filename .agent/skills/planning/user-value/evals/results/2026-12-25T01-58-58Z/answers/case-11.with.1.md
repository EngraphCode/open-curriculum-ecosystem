I wrote this for every member **booked for the next evening**, not everyone in the club. The trial only texted people with bookings, and a member without one has nothing to be reminded of. It is a draft: no file is saved, the plans command has not checked it and no reviewer has read it.

```markdown
---
id: # to be made with uuidgen when the file is saved
type: StrategicPlan
title: Text every booked member the evening before their workshop
state: sketch
place: 1
appetite: 1
serves: 469c239e-e0ce-4da3-933f-bf72a44cfb40
criteria:
  - id: "#c1"
    text: Over the first ten weeks of texts for both days, at most 15 of every 100 booked benches stand empty on Tuesdays, and at most 15 on Thursdays.
    accepted: false
    proofs:
      - kind: measurement
        shows: "The tutors' evening counts, added up for each day, are at or under 15 in 100. In the trial they were 12 with a text and 40 without."
  - id: "#c2"
    text: Over the same ten weeks, each member with a booking when the texts go out is sent one the evening before, unless they gave no number or declined texts, and nobody else is sent one.
    accepted: false
    proofs:
      - kind: measurement
        shows: The list of texts sent matches the bookings for each workshop, and every booked member left out is listed with the reason.
reviews:
  - perspective: Does the evidence support this bet, and are its limits stated?
    reviewer: Reviewer who did not write the plan
    moment: before the owner is asked to agree
  - perspective: Are fewer booked benches empty, and what still keeps members away?
    reviewer: Reviewer
    moment: after the first ten weeks of texts for both days
---

# Text every booked member the evening before their workshop

Every member with a bench booked for a Tuesday or Thursday workshop gets a text the evening before. Booked benches stand empty while others wait for a place, mostly because members forget. In the autumn trial, 12 of 100 benches were empty on the days with a text, against 40 of 100 on the days without. One delivery plan extends the texts to both days, and the tutors' counts show whether the gain holds.

## Outcome

Booked benches on both days stand empty about as rarely as they did on the trial's Tuesdays.

This is most of the way to the initiative's aim, but not all of it. The aim is fewer than 5 in 100, and the trial reached 12.

## Not done

- **Texts to members with no booking.** The trial did not test them, and they have no bench to leave empty.
- **Help for members who remember but cannot come.** Of the 11 absences in the desk book, two were a late bus and a sick child. A reminder prevents neither.
- **Offering a freed bench to the waiting list.** It might close the remaining gap, but it is a separate bet.

## Who gains

- **Booked members** are reminded in time to come.
- **Tutors** who prepare for ten find more of the ten there.
- **The person who runs the workshops** learns whether the texts work on both days.

Members on the waiting list gain no place directly, since a booked bench stays booked.

## When it stops

- After five Thursdays with texts, 20 or more of the 50 benches have stood empty: no better than without them.
- The owner declines the plan, or the club may not text members for this purpose.

## Settled here

- **Forgetting is the cause to act on.** In 9 of the 11 absences the member forgot or had the wrong day. The desk rang only some of those absent, so this is a sign and not a rate.
- **The trial is good evidence, not proof.** Texts went only to Tuesdays, so some of the gap may be a difference between the days. Texting on Thursdays tests that.
- **Success is counted in benches, not texts opened.** 94 of 100 texts were opened, but that does not show who came.
- **The limit is 15 in 100.** It allows a little more than the trial's 12, for chance, and is far below 40.
- **Open, for the owner:** may the club text every booked member, and how does a member decline?
- **Open, for whoever ran the trial:** how were the texts sent, and can the same way serve both days? The delivery plan rests on this, and looks there before anything is built or bought.
```

**Decisions for the person who runs the workshops**
1. **Do you agree to this plan?** The chair's note asks for texts, but the README says the decision is yours. Work waits for your yes, and `agreed` stays out until then.
2. **Is "every booked member" right?** If the chair meant the whole membership, that is a different bet with no evidence behind it yet.
3. **Is a partial result enough for this bet?** I recommend yes: go from 40 to about 12 in 100 on Thursdays first, then use the remaining absences to choose what comes next.

The chair wants this from January. Whether that is realistic depends on the two open questions, as nothing here records how the trial texts were sent or whether members consented.

If you want it saved, it belongs at `.agent/plans/tiers/strategic-plans/evening-before-texts.md`.
