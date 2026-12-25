I've written the sketch, but **an earlier plan for the same thing was ended a week ago, on 12 November 2026**. That plan is [`to-the-door.md`](.agent/plans/tiers/strategic-plans/to-the-door.md). Only three tools were asked for in five Saturdays, and both drivers have moved away. The person who runs the software said not to take it up again until somebody can drive every Saturday.

Your notes don't mention a driver, so the plan puts that to them as an open question. A sketch starts no work, so it can be saved while you wait for the answer.

**Save as `.agent/plans/tiers/strategic-plans/saturday-to-the-door.md`:**

```markdown
---
id: ba170d1f-2089-438e-879a-49c5ab7aa1b1
type: StrategicPlan
title: A member who cannot come has a tool brought to the door on Saturdays
state: sketch
place: 3
appetite: 2
serves: 9a16b781-7e63-4bf8-a22a-e652fc34e72c
criteria:
  - id: "#c1"
    text: Within three months, forty tools have been brought to a member's door.
    accepted: false
    proofs:
      - kind: measurement
        shows: the desk's count in its book, which reaches forty or more within the three months
reviews:
  - perspective: Is the bet still a good one?
    reviewer: Reviewer
    moment: after each delivery plan
---

# A member who cannot come has a tool brought to the door on Saturdays

On Saturdays, a member who cannot come to the library will be able to have a tool brought to the door. Some members cannot walk far, and some have small children at home, so a tool on our shelf is of little use to them. A member will ask for a tool, it will be brought on a Saturday, and the desk will count it in its book. An earlier try found few who asked and lost its drivers, so somebody who can drive must be found first.

## Outcome

Forty tools reach the doors of members who could not come for them, within three months.

## Not done

- Nothing is brought on any day but Saturday.
- Nothing is brought that takes two people to carry.

## Who gains

- Members who cannot walk far can borrow a tool without the walk.
- Members with small children at home can borrow a tool without leaving the house.

## When it stops

It stops if fewer than five tools are asked for in the first month.

## Settled here

- This is a new plan, and does not reopen [Tools come to the member's door](to-the-door.md), because that plan is closed and a closed plan stays as it is. It ended on 12 November 2026, after three tools were asked for in five Saturdays and the two who drove had moved away.
- This plan waits for somebody who can drive every Saturday. The closed plan says, under its own "Settled here", that the work is not to be taken up again before then. The notes for this plan ask for the work and name no driver.
- Open, for the person who runs the software: can somebody now drive every Saturday, and who? If nobody can, does the condition of 12 November still hold? Until this is answered, the plan stays a sketch.
```

**For you to know**
- **Who decides:** the README says the person who runs the software decides what is built. I found no record that they agreed to this plan, so it claims none.
- **The target:** forty in three months is about three each Saturday, and the earlier try had three requests in five. That pace would probably also fall short of your five in the first month. I kept your numbers, but what makes you expect more requests this time is worth telling them.
- **Reasons left out:** your notes don't say why other days and two-person tools are excluded. If you tell me, I'll add it.
- **Not checked:** I couldn't run the plan checker here. Run `pnpm agent-tools:plans` before the plan is committed.

**What I need from you:** do you know of anyone who can drive every Saturday? If so, give me the name and I'll add it to the question for the person who runs the software.
