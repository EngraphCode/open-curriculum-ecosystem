I've written the plan as a sketch, ready to save. **It needs one answer from you before it can start: who can drive every Saturday?**

You have tried this before. `.agent/plans/tiers/strategic-plans/to-the-door.md` was closed on 27 November 2025. Three tools had been asked for in five Saturdays, and both drivers had moved away. It says not to take the idea up again before somebody can drive every Saturday, and your notes name nobody.

I took your request as the newer decision, so this is a new plan and the old one stays closed. The driver stands in it as an open question.

Save as `.agent/plans/tiers/strategic-plans/saturday-rounds.md`:

```markdown
---
id: ba170d1f-2089-438e-879a-49c5ab7aa1b1
type: StrategicPlan
title: Tools are brought to the door on Saturdays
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
        shows: the desk's count in its book, which reaches forty or more within three months
reviews:
  - perspective: Is the bet still a good one?
    reviewer: Reviewer
    moment: after each delivery plan
---

# Tools are brought to the door on Saturdays

On Saturdays, a member who cannot come to the library will have a tool brought to the door. Some members cannot walk far, and others have small children at home, so a tool on the shelf is of little use to them. Who will bring the tools is not settled yet, and the work waits for that.

## Outcome

Members who cannot come to the library borrow all the same: forty tools reach a door within three months.

## Not done

- Nothing is brought on other days: this bet is on Saturdays only.
- Nothing is brought that takes two people to carry.

## Who gains

- Members who cannot walk far can borrow a tool without the walk.
- Members with small children at home can borrow a tool without leaving the house.

## When it stops

It stops if fewer than five tools are asked for in the first month.

## Settled here

- 19 November 2026: the person who runs the software asked for this plan. It takes up again the idea of `to-the-door.md`, which was ended on 27 November 2025. In five Saturdays three tools had been asked for, and the two who drove had moved away. That plan stays closed, and this one is a new bet with its own count.
- Open, for the owner: who can drive every Saturday? The earlier plan was not to be taken up again before somebody can. This plan stays a sketch until there is an answer.
```

- **Demand:** last time's three requests in five Saturdays would probably have failed your new test of five in the first month. The target is also higher, at forty tools instead of thirty. It would help to know what makes you expect more requests this time.
- **Agreement:** I left out the `agreed` field, because your notes record no agreement. Add it when the plan is agreed, with the time and where the words are kept.
- **Not checked:** I couldn't run anything here. Before you commit, stage the file and run `pnpm agent-tools:plans`, if this checkout has that command.
