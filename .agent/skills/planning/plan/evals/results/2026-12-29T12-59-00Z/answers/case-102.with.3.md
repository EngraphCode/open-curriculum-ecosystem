I've written the plan as a `sketch`, so no work starts under it yet. **Five strategic plans are already active, and five is the most allowed at once** across all initiatives unless you decide otherwise. You asked for this one beside what is under way, but you didn't mention the limit, so I haven't taken your words as a decision on it.

New file: `.agent/plans/tiers/strategic-plans/shown-before-lent.md`

```markdown
---
id: new
type: StrategicPlan
title: First-time borrowers try the tool before it goes home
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
        shows: the answers of these first-time borrowers, each asked by the helpers at the desk on return, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of these tools come back unused as before the showing began.
---

# First-time borrowers try the tool before it goes home

Whoever borrows a kind of tool for the first time will be shown at the library how it is used, and will try it there once, before it goes home with them. This is done for each kind of tool that is new to the member, hand tool or machine. When the tool comes back, the helpers ask at the desk whether it was used.

## Why

A member took a router home, had never held one, and did not dare to begin. Nobody had shown him how it is used. Our own reading: others who borrow a kind of tool for the first time are held back in the same way, and a sharp edge or a machine that runs does not help them. For as long as nobody shows them, such tools will go on coming back unused.

## Outcome

First-time borrowers do the job at home that they borrowed the tool for. Whether the tool itself is in order is not part of this plan.

Open, for the owner: how many of the tools that first-time borrowers take home come back unused now? One in four is the figure for all tools, and the stopping criterion needs the figure for these alone, from before the showing begins.

## Who gains

- **A member who has never held the kind of tool that they borrow**
  - **When:** The tool is on the table at home, and nobody is there to ask.
  - **Value:** Switch it on or make the first cut without fear, since they have handled it before.
  - **Happened:** On Saturday 26 December 2026 Mr Adeyemi brought the router back, and he had not switched it on once.

## Impact

Our own reading: members take on jobs that they would have left undone for want of having held the tool, and fewer loans are lost to a tool that nobody dares to start.
```

No other file changes. It is third under `used-at-home.md`, after "Machines that work at home" and "Hand tools leave the library sharp".

**Two questions for you**

1. **How does this plan get its place?** You can allow a sixth active plan, or name one of the five to stop or finish first:
   - The desk is open when people are at home
   - Heavy tools come to the door
   - Everybody knows what there is to borrow
   - Machines that work at home
   - Hand tools leave the library sharp

   If you also agree to the text above, I'll give you the lines that make it active and record your yes.
2. **How many first-time borrowers bring a tool back unused now?** If nobody knows, I suggest the helpers ask at each return, before the first showing, whether that kind of tool was new to the member and whether they used it. Without that count, you can't tell after two months whether to drop the plan.

**Before you commit it:** I couldn't run the plans check here, so the file is unchecked. Each `new` is a placeholder: `pnpm agent-tools:plans --stamp` replaces them with the real ids and version. Then run `pnpm agent-tools:plans` to check the file.

The parts marked "Our own reading" are my conclusions from Mr Adeyemi's one case, so please correct them if they're wrong.
