I'd advise against this bet as asked: the club's records suggest members don't forget workshops, they can't cancel them. I've drafted the strategic plan around that instead.

- **Why members missed:** the desk book gives reasons for 11 absences, and none is forgetting. Nine members knew beforehand and tried to give the bench back, but nobody answered, the desk was shut, the mail bounced or the website had no way to do it. The other two had a late bus and a child who fell ill an hour before.
- **What the trial shows:** 94 of 100 texts were opened. It doesn't record who came, so it can't show that texts fill benches. Three of the 11 absences were on Tuesdays, when everyone booked had been texted.
- **Limits:** the desk rang only some absentees, so these 11 may not be typical.

## Draft plan

```markdown
---
id: (generate a UUID when filed)
type: StrategicPlan
title: A member who cannot come can give the bench back
state: sketch
place: 1
appetite: 2
serves: 469c239e-e0ce-4da3-933f-bf72a44cfb40
criteria:
  - id: "#c1"
    text: A member can give back a booked bench at any hour, without waiting for the desk, and is told at once that it is done.
    accepted: false
    proofs:
      - kind: test
        shows: A bench given back while the desk is shut is released, and the member gets a confirmation.
  - id: "#c2"
    text: A bench given back is offered to the waiting list without anybody at the desk having to act.
    accepted: false
    proofs:
      - kind: test
        shows: With the desk shut, a released bench is offered to a waiting member, and is booked to them when they accept.
  - id: "#c3"
    text: Over 20 workshops in a row after launch, fewer than one booked bench in twenty stands empty.
    accepted: false
    proofs:
      - kind: measurement
        shows: The tutors' evening counts give fewer than 10 empty benches out of 200 booked, or the same share if fewer are booked.
reviews:
  - perspective: Do the tutors' counts and the desk book still support this cause?
    reviewer: Reviewer
    moment: before the first delivery plan starts
  - perspective: Are benches given back, and are they filled again?
    reviewer: Reviewer
    moment: after the first 10 workshops with the new way in use
---

# A member who cannot come can give the bench back

Members who cannot come will be able to give their bench back at any hour,
and it will go to somebody on the waiting list. Today benches stand empty
while others wait, and most absentees the desk reached had tried to cancel
and failed. The first delivery plan makes giving back work; the second
passes the bench on.

## Outcome

Booked benches that would have stood empty are given back in time and used
by waiting members, so that fewer than one in twenty stands empty.

## Not done

- Evening-before texts to every member. No recorded absentee had forgotten,
  and the trial did not record attendance. Reopen this if the tutors' counts
  show clearly fewer empty benches on the trial's Tuesdays than its Thursdays.
- Penalties for not coming. Most of the recorded absentees tried to cancel.
- Absences that arise in the last hour, which are often too late to refill.

## Who gains

- A booked member can give the bench back when they learn they cannot come.
- A waiting member can take a bench that would have stood empty.
- Tutors can prepare for people who will be there.
- Desk staff no longer have to handle each cancellation by hand.

## When it stops

- Before building: the tutors' counts, or further calls to absentees, show
  that most empty benches have another cause.
- After the first 10 workshops in use: hardly any benches are given back, and
  empty benches have not become fewer.
- Two delivery plans have been spent. The appetite is not raised.

## Settled here

- The cause comes before the remedy: nine of the 11 recorded absentees tried
  to give notice and could not (docs/desk-book.md).
- Opened texts are not evidence of attendance (docs/trial-of-texts.md).
- The first delivery plan starts only once its design fixes how a bench is
  given back. The website's code is not in this copy and must be read first.
- Open, for the owner: does this replace the chair's request of 30 November
  for texts to all members from January?
```

## What is needed from you

1. **Do you agree to this plan in place of the texts?** The README says whoever runs the workshops decides, so the chair's note alone doesn't settle it. No work starts until that person agrees.
2. **Can you get the tutors' evening counts for 22 September to 26 November?** Comparing Tuesdays with Thursdays is the cheapest test of whether the texts worked. If they clearly did, I'd revise the plan to include a text, sent only to members with a booking and containing a way to give the bench back.

In the meantime, the desk could fix the bouncing email address and check the phone messages daily. Neither needs to wait for the plan.

I haven't saved a file, run the plan checker or had the draft reviewed.
