I've written the sketch, but one thing stands in its way: this has been tried before. [`to-the-door.md`](.agent/plans/tiers/strategic-plans/to-the-door.md) was ended on 12 November, after three tools were asked for in five Saturdays and both drivers moved away. It says the work is **not to be taken up again before somebody can drive every Saturday**. Your notes don't mention a driver, so the sketch carries this as an open question. No work starts from a sketch.

Save this as a new file, and leave the old plan as it is.

**`.agent/plans/tiers/strategic-plans/saturday-tools-to-the-door.md`**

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
        shows: the desk's count in its book is forty or more tools brought to a door within three months
reviews:
  - perspective: Is the bet still a good one?
    reviewer: Reviewer
    moment: after each delivery plan
---

# A member who cannot come has a tool brought to the door on Saturdays

On Saturdays, a member who cannot come to the library will have a tool brought to their door. Some members cannot walk far, and others have small children at home, so a tool on our shelf is of little use to them. One person will carry each tool, and the desk will count in its book those that are brought. Who will drive is not yet known, and an earlier try ended partly for want of drivers.

## Outcome

Forty tools reach members' doors within three months.

## Not done

- Nothing is brought on any day but Saturday.
- Nothing is brought that takes two people to carry.

## Who gains

- Members who cannot walk far can borrow a tool without the journey.
- Members with small children at home can borrow a tool without leaving the house.

## When it stops

It stops if fewer than five tools are asked for in the first month.

## Settled here

- This is a new plan, and does not reopen [Tools come to the member's door](to-the-door.md), because that bet is closed. In its five Saturdays three tools were asked for, and the two who drove have moved away.
- This plan waits for somebody who can drive every Saturday, because the closed plan says that the work is not to be taken up again before then.
- Open, for the owner: who can drive every Saturday? Until that is answered, this plan stays a sketch.
```

**For the person who runs the software**
- **Who can drive every Saturday?** They ended the earlier plan and decide what is built, so this is theirs to answer. The plan also needs their agreement, and I have recorded none.

**Worth weighing before then**
- **Demand:** the last try had three requests in five Saturdays, which would fall short of your five in the first month. The new target is also higher, at forty tools instead of thirty. Your notes don't say what would bring in more requests this time.
- **When the count starts:** your notes don't say when the three months begin. I'd suggest the first Saturday a tool can be brought. If you agree, add that to the criterion.

I couldn't run the plans check here, so someone should run `pnpm agent-tools:plans` before this is committed.
