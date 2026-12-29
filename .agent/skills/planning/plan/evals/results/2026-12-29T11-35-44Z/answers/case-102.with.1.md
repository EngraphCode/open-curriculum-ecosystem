I've written the plan, but as a `sketch`, not `active`, because **you already have five active strategic plans, and five is the limit across all initiatives**. Yours would be the sixth, and only you can decide that.

**File 1, new: `.agent/plans/tiers/strategic-plans/tried-here-first.md`**

```markdown
---
id: new
type: StrategicPlan
title: New borrowers try the tool here first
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
        shows: the answer of each of these members when the helpers ask at the desk, at each return, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of the tools lent to first-time borrowers come back unused as before it began.
---

# New borrowers try the tool here first

Whoever borrows a kind of tool for the first time will be shown at the library how it is used. They then try it there once, before it goes home with them.

## Why

Our own reading: some tools come back unused because the borrower has never handled one and does not dare to begin alone. A tool in good order does not help with that, and for as long as nobody shows them, they carry it home and back for nothing.

## Outcome

A tool that is new to its borrower gets used while it is on loan. Members who have borrowed that kind before take it home as they do now. Repairing and sharpening tools is not part of this.

Open, for the owner: how many of the tools lent to first-time borrowers come back unused now? The one in four that the initiative names is for all tools. Without this number, taken before the first showing, nobody can tell whether to stop.

Open, for the owner: what happens when a heavy tool is brought to the door of somebody who has never borrowed that kind? They may not have been at the library to try it.

## Who gains

- **A member who borrows a kind of tool for the first time**
  - **When:** They are at home with the job in front of them, and have never used such a tool there.
  - **Value:** Start the job with a tool that they have already had in their hands.
  - **Happened:** On 26 December 2026 Mr Adeyemi brought the router back without having switched it on. He had never held one, nobody had shown him how it is used, and he did not dare to begin.

## Impact

Our own reading: people in the street take on jobs that they would otherwise have left undone, and grow surer with each new kind of tool.
```

No other file changes. The plan points up to its initiative, and it comes last there, after the machines (1) and the hand tools (2).

**What I need from you**

1. **Shall this be a sixth active plan, or does another make room?** If one should make room, I'd look first at "Everybody knows what there is to borrow". It is last in your second-priority initiative. If none of its delivery plans has started, it can go back to `sketch`. I can't see the delivery plans from here, so please check that.
2. **Do you agree to the text as it stands?** I have not taken your request as agreement to words you hadn't yet seen. Work can start only once you agree and the plan is active. In the new file, `state: sketch` then becomes `state: active`, and these lines go in after the stopping criterion, with the time of your yes:

   ```yaml
   agreed:
     id: new
     at: <time of your yes, such as 2026-12-29T18:00:00Z>
     version: new
   ```

3. **How many first-time borrowers bring the tool back unused now?** I found no figure for them. I suggest the helpers start asking at the desk before the first showing.
4. **What about heavy tools brought to the door?** "Heavy tools come to the door" is for people who cannot carry them, so your rule of trying it here first may not fit them.

**Before you commit it:** the plan has not been checked or reviewed. Each `new` is a placeholder. Someone needs to run `pnpm agent-tools:plans --stamp` to fill them in, then `pnpm agent-tools:plans` to check the plan. I found no register of requests in this copy, so the plan names none.

The two parts marked "Our own reading" are my conclusions from Mr Adeyemi's one visit. Please correct them if you know better.
