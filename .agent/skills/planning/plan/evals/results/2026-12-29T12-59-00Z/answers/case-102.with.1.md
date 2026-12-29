I've written the plan as a `sketch`, not `active`, because five strategic plans are already active and five is the most the planning rules allow at once. Going past that is your decision (question 1 below). No work starts under it until then.

**New file: `.agent/plans/tiers/strategic-plans/shown-before-lent.md`**

```markdown
---
id: new
type: StrategicPlan
title: Shown and tried before it goes home
version: new
state: sketch
place: 3
appetite: 2
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten of the members who borrow a kind of tool for the first time have used it by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of these first-time borrowers, each asked by the helpers at the desk when the tool comes back, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of the tools lent to first-time borrowers come back unused as before it began.
---

# Shown and tried before it goes home

Whoever borrows a kind of tool for the first time will be shown at the library how it is used, and will try it there once, before it goes home with them.

## Why

Mr Adeyemi had never held a router, nobody had shown him how it is used, and he did not dare to begin. Our own reading: other members who bring a tool back unused were held up by the same thing, and this will go on for as long as nobody shows them. The other two bets of this initiative put the tool in order, and neither helps a person who does not know how to handle it.

## Outcome

First loans end in work done at home, and not in a tool carried back untouched. Members who have borrowed that kind of tool before take it home as they do now. Whether a machine runs and has its parts is left to "Machines that work at home", and sharpening to "Hand tools leave the library sharp".

Open, for the owner: how many of the tools lent to first-time borrowers come back unused now? The initiative says one in four, but that is for all loans. The number is needed before the first tool is shown, since the stopping criterion compares with it.

## Who gains

- **A member who borrows a kind of tool that they have never used**
  - **When:** They have it at home, and are about to switch it on or make the first cut alone.
  - **Value:** Do the job that they borrowed it for.
  - **Happened:** On Saturday 26 December 2026 Mr Adeyemi brought the router back, and had not switched it on once.

## Impact

Our own reading: people take on repairs that they would have left alone, and a tool that is out on loan is less often kept from a neighbour for nothing.
```

No other file changes. The new plan points up to `used-at-home.md`, and place 3 puts it last there, after the machines and the hand tools.

**Two questions for you**

1. **How should this start now?** You can allow a sixth active plan, or end one of these five first:
   - Machines that work at home
   - Hand tools leave the library sharp
   - The desk is open when people are at home
   - Heavy tools come to the door
   - Everybody knows what there is to borrow

   I can't see how far each one has got, because the delivery plans are not in this copy. Before you allow a sixth, check that the helpers have time: sharpening and the evening desk already rely on them. If you say yes to this text and to starting it, I will give you the lines that make it `active` and record your agreement.

2. **How many first-time borrowers bring a tool back unused now?** If nobody knows, have the helpers ask them at the desk before the showings begin. Without that number, you could not tell whether to drop the plan after two months.

**Also worth knowing**

- **My own wording:** the sentences after "Our own reading:" are my conclusions, not something you told me. Please correct them if they are wrong.
- **Heavy tools:** as you put it, the rule also covers people who have a heavy tool brought to the door. They would have to come to the library once first. Tell me if you want it otherwise.
- **Before it is committed:** someone needs to run `pnpm agent-tools:plans --stamp`, which replaces each `new` with a real id and version, and then `pnpm agent-tools:plans` to check the plan. I could run neither here, so the plan is unchecked.
- **Your request:** I found no register of requests in this copy, so the plan names none. If you keep one, give me the id of this request and I will add it.
