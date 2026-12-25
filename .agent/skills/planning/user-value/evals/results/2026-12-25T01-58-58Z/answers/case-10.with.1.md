I've drafted the plan, but **its bet is not the text**. The club's own records don't support a reminder as the fix, so the plan is for letting members give a bench back.

- **Nobody in the desk book said they forgot.** Of the 11 members recorded, 9 knew beforehand and couldn't tell the desk or give the bench back. The other two were a late bus and a child who fell ill an hour before.
- **The trial didn't measure attendance.** It shows 94 of 100 texts opened, not whether more people came.
- **Texts may still help.** The desk book has 3 no-shows on Tuesdays (texted) and 8 on Thursdays (not texted). The desk rang only some of the absent, so this is a hint, not a result. The tutors' nightly counts for those 20 evenings could settle it.

```markdown
---
id: <run uuidgen when the file is made>
type: StrategicPlan
title: Members can give back a bench they cannot use
state: sketch
place: 1
appetite: 2
serves: 469c239e-e0ce-4da3-933f-bf72a44cfb40
criteria:
  - id: "#c1"
    text: Over 20 workshops in a row, fewer than one booked bench in twenty stands empty.
    accepted: false
    proofs:
      - kind: measurement
        shows: The tutors' evening counts, added up, give fewer than 10 empty benches in 200 booked.
  - id: "#c2"
    text: A member can give a bench back at any hour, without anybody at the desk, and is told that it worked.
    accepted: false
    proofs:
      - kind: test
        shows: A booking given back while the desk is shut is cancelled and confirmed to the member.
  - id: "#c3"
    text: Every bench given back by the evening before is offered to the waiting list before the workshop.
    accepted: false
    proofs:
      - kind: measurement
        shows: Over the same 20 workshops, each bench given back in that time has an offer recorded against it, if anybody was waiting.
reviews:
  - perspective: Do the tutors' counts support this bet, or texts?
    reviewer: Reviewer who did not write the plan
    moment: before the owner is asked to agree
  - perspective: Are fewer booked benches empty, and are returned ones being used?
    reviewer: Reviewer
    moment: after the first 20 workshops with the new way in use
---

# Members can give back a bench they cannot use

Members who cannot come will be able to give their bench back at any hour, and
it will be offered to somebody waiting. Today benches stand empty although
members often know beforehand, because the desk is shut, the line is engaged or
messages go unanswered. A way to give a bench back will be added to the website,
where members already book, and returned benches will go to the waiting list.

## Outcome

Benches whose members cannot come are returned in time and used by others, so
that fewer than one booked bench in twenty stands empty.

## Not done

- **Reminder texts to every member.** No recorded absence was due to forgetting,
  and the trial did not record attendance. The tutors' counts may reopen this.
- **Texts to members with no booking.** They have no bench to come to or return.
- **Penalties for not coming.** Most members recorded had no working way to tell us.
- **Absences that arise in the last hour.** There is little time to fill the bench.

## Who gains

- **A member who cannot come** can give the bench back without reaching the desk.
- **A member on the waiting list** can take a bench that would have stood empty.
- **Tutors** can prepare for ten and have closer to ten there.
- **The desk** has fewer calls and messages to handle.

## When it stops

- Before work starts, if the tutors' counts show fewer than one booked bench in
  twenty empty on the texted Tuesdays, and clearly more on Thursdays. The choice
  between this plan and texts then goes back to the owner.
- If two delivery plans have been used and #c1 is not met.

## Settled here

- **Compare the counts first.** Take the tutors' counts for the 20 trial evenings,
  22 September to 26 November 2026, Tuesdays against Thursdays. The records
  exist, and could overturn the bet. Different weekdays may also differ for
  reasons other than the text.
- **Use the website.** It is open when the desk is shut, and members book there.
- **Evidence.** `docs/desk-book.md` (11 members, only some of those absent) and
  `docs/trial-of-texts.md`. The request is in `docs/chair-note.md`.
- **Before design,** search the website's code and its booking system for an
  existing cancellation feature. The code is not in this repository.
- Open, for the owner: how does a member who booked at the desk, or does not use
  the website, give a bench back?
```

## What I need from you
1. **Can you get the tutors' counts for the 20 trial evenings?** If Tuesdays were clearly fuller, I'd rewrite the plan around texts to those who have booked, ideally with a way to give the bench back in the text.
2. **Do you agree to this bet in place of the chair's request?** The README leaves the decision to whoever runs the workshops. I found no agreement to the January texts, so the plan is a `sketch` with no `agreed` entry, and no work should start under it yet.

I haven't saved the plan or run the plans check. Its place would be `.agent/plans/tiers/strategic-plans/give-back-a-bench.md`.
