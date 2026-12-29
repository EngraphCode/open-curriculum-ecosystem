I've written one new file, and no existing file changes. I couldn't run the plans check here, and no reviewer has read the plan.

**`.agent/plans/tiers/strategic-plans/tried-before-it-goes-home.md`**

```markdown
---
id: new
type: StrategicPlan
title: Tried here before it goes home
version: new
state: active
place: 3
appetite: 2
serves:
  id: new
  plan: 01a2b860-d955-7106-8e56-2eaf83bac4c3
criteria:
  - id: new
    text: Eight in ten of those who borrow a kind of tool for the first time have used it by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of these first-time borrowers, each asked by the helpers at the desk when the tool comes back, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of the tools lent to first-time borrowers come back unused as do now.
---

# Tried here before it goes home

Whoever borrows a kind of tool for the first time will be shown at the library how it is used, and will try it there once, before it goes home with them. The showing and the try are part of that first loan, and both happen before the tool leaves.

## Why

Our own reading: a member who has never held a tool, and whom nobody has shown how it is used, may not dare to begin alone at home. We know of one such case, and expect that there are others among the tools that come back unused. One try at the library should take away that fear. Until then such tools go out for nothing, and the jobs that they were borrowed for stay undone.

## Outcome

People who borrow a kind of tool for the first time use it at home. Whoever has borrowed that kind before takes it home as they do now.

Open, for the owner: how many of the tools lent to first-time borrowers come back unused now? One in four is the figure for all loans. The stopping criterion compares with this number, so it has to be known before the first showing.

## Who gains

- **A member who borrows a kind of tool for the first time**
  - **When:** They have never held one, and nobody has shown them how it is used.
  - **Value:** Begin at home with a tool they have already tried, and do the job they borrowed it for.
  - **Happened:** On Saturday 26 December 2026 Mr Adeyemi brought the router back without having switched it on once. He had never held one, nobody had shown him, and he did not dare to begin.

## Impact

Our own reading: things are mended and made in the street by people who would have left the job, because the tool was strange to them.
```

**For you to decide**

1. **Do you want a sixth active plan?** The planning rules allow five active strategic plans at a time, and you have five now. Going past that is your decision. I wrote this one as `active` because you asked for it now, beside the others. If you would rather keep to five, tell me which plan should give way, or this one can wait as a `sketch`.
2. **How many first-time loans come back unused now?** You drop the plan if that number does not improve, but the plans only give one in four for all loans. If nobody knows, have the helpers ask at each return, before the showings begin, whether it was a first loan of that kind and whether the tool was used.
3. **Do you agree to the text as it stands?** I left out `agreed`, because you have not seen the text until now. No work starts under the plan until you say yes. I will then give you the lines to add.

**When you save it**

- Leave each `new` as it is. `pnpm agent-tools:plans --stamp` fills in the ids and the version. Then run `pnpm agent-tools:plans` to check the file.
- This copy has no register of your requests, so the plan names none. If this request has an id there, send it to me and I will add it.
