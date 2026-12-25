I've drafted this as a sketch because nobody has agreed it yet. The chair asked for it, but the README says the person who runs the workshops decides. It would live at `.agent/plans/tiers/strategic-plans/evening-before-texts.md`. I haven't saved or checked it, and it still needs an `id` from `uuidgen`.

```markdown
---
id: <from uuidgen>
type: StrategicPlan
title: Text every booked member the evening before a workshop
state: sketch
place: 1
appetite: 1
serves: 469c239e-e0ce-4da3-933f-bf72a44cfb40
criteria:
  - id: "#c1"
    text: Over the first twenty workshops with texts on both days, at most 15 in 100 booked benches stand empty.
    accepted: false
    proofs:
      - kind: measurement
        shows: The tutors' evening counts, Tuesdays and Thursdays listed separately, total at most 15 empty per 100 booked.
  - id: "#c2"
    text: At each of those workshops, every member booked when the texts go out is sent one the evening before, unless they have no usable number or have declined texts.
    accepted: false
    proofs:
      - kind: measurement
        shows: The booking list set against the list of texts sent leaves only members recorded as having no number or having declined.
reviews:
  - perspective: Are fewer booked benches empty on Thursdays, where texts are new?
    reviewer: Reviewer
    moment: after the tenth workshop, and again after the twentieth
---

# Text every booked member the evening before a workshop

Every member with a bench booked gets a text the evening before, on Thursdays as well as Tuesdays. Booked benches stand empty mostly because people forget, while others sit on the waiting list and tutors prepare for ten. The work extends the autumn trial's text to every workshop, then uses the tutors' counts to see whether the benches fill.

## Outcome

At most 15 in 100 booked benches stand empty across the first twenty workshops.

In the trial, 12 of 100 were empty on the Tuesdays with texts, and 40 of 100 on the Thursdays without. The target allows a little slippage from 12. Texts opened (94 of 100) is not a measure of success: an opened text can still leave an empty bench.

## Not done

- **Texts to members with no booking.** They have nothing to be reminded of, and the trial did not test it.
- **Reaching the initiative's target alone.** That is fewer than 1 in 20 empty; the trial reached about 1 in 8.
- **Absences that a reminder cannot prevent,** such as a missed bus or a sick child.

## Who gains

- **Booked members** are reminded in time to come.
- **Tutors** prepare for ten and teach closer to ten.
- **The person who runs the workshops** can see whether texts work on both days.

Members on the waiting list gain only indirectly: this plan does not pass an unused bench to them.

## When it stops

- After ten workshops, if 30 or more in 100 booked benches are still empty on Thursdays. The trial's gain may then have come from the day and not the text.
- If the person who runs the workshops judges the cost, or members' objections, to outweigh the benches filled.

## Settled here

- **Why a reminder fits.** Of 11 absent members in the desk book, 9 had forgotten or mistaken the date; 2 were prevented from coming. The desk rang only some of those absent, so this is a guide and not a rate.
- **What is uncertain.** Texts went only to Tuesdays, so the day and the text cannot be told apart. Thursdays are therefore counted separately.
- **Every workshop gets texts, with no comparison group.** The trial's gap is large, and Thursday's earlier 40 in 100 serves as the baseline.
- **What exists already.** The trial sent 100 texts, so some means of sending exists. The records do not name it. It is looked at before anything is built or bought.
- Open, for the owner: how were the trial's texts sent, what did they say and cost, and can the same means cover both days?
- Open, for the owner: does the club hold mobile numbers for all booked members, and were they told that the club may text them?
```

**Decisions for the person who runs the workshops**

1. **Do you agree to the plan, with 15 in 100 as the target?** That figure is my proposal. Work waits for your yes.
2. **Is "every member" right as "every member with a booking"?** I read it that way because that is what the trial tested. Texting the whole membership would be a different plan.
3. **Can you answer the two open questions?** They decide whether a January start is realistic.

The plan should also have its expert review before it goes to them for agreement. That hasn't happened yet.
