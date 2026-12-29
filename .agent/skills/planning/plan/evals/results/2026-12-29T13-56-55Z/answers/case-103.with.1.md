I've written the plan as active: it is the fourth active strategic plan, and the limit is five. It is third and last under `used-at-home.md`. No other file changes.

**New file: `.agent/plans/tiers/strategic-plans/first-try-at-the-library.md`**

```markdown
---
id: new
type: StrategicPlan
title: The first try is at the library
version: new
state: active
place: 3
appetite: 10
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

# The first try is at the library

Whoever borrows a kind of tool for the first time will be shown at the library how it is used, and will try it there once, before it goes home with them. Ten kinds of tool are taken on, one after another. Each kind has a delivery plan of its own, and members can use what that plan brings as soon as it is done.

## Why

In December 2026 a member brought a router back without having switched it on. They had never held one, nobody had shown them how it is used, and they did not dare to begin. Our own reading: others who borrow a kind of tool for the first time are held back in the same way, and are part of the reason why one tool in four comes back unused. A tool that runs and is sharp does not help somebody who is afraid to start it.

## Outcome

Members do the job at home for which they borrowed a tool that was new to them. Whether a machine runs and has its parts stays with "Machines that work at home", and whether an edge is sharp stays with "Hand tools leave the library sharp".

Open, for the owner: which are the ten kinds of tool, and in what order are they taken? The first delivery plan waits for the first kind to be named.

Open, for the owner: how many of the tools lent to first-time borrowers come back unused now, and from which day do the two months run? The one figure on record, one in four, is for all tools and all borrowers. The count has to be made before the first kind of tool is started, or the stopping criterion cannot be judged.

## Who gains

- **A member who has never held the kind of tool that they are borrowing**
  - **When:** They are at the desk, about to take it home, and do not know how to begin.
  - **Value:** Start the job at home, having handled the tool once already.
  - **Happened:** On 26 December 2026 a member returned a router that they had not dared to switch on.

## Impact

Our own reading: people take on repairs and pieces of work that they would have left alone, because a tool that is new to them no longer puts them off.
```

**What I need from you**
1. **Do you agree to this text?** Your request asked for the plan, but work under it waits for your yes to the words themselves. I'll then give you the lines that record it.
2. **Which are the ten kinds, and which comes first?** I suggest the router, since that is where you saw the trouble.
3. **How many first-time borrowers bring a tool back unused now?** I suggest the helpers start asking at every return now, before the first kind is started, and note who was a first-time borrower. I would count the two months from the day the first kind is first shown to members.

**What to keep in mind**
- **There is no spare delivery plan.** Ten kinds use the whole appetite of ten, which is also the most a plan may have. A delivery plan that is stopped still counts, so its kind could not be tried again under this plan.
- **The helpers may be stretched.** They already have the sharpening and the two evenings. The sharpening plan ends if they cannot keep up for two months, so check that they have time for the showing too.
- **I left the member's name out,** because the plan stays in the repository.

**Before you commit it**
- **Fill in the ids:** each `new` is a placeholder. Someone with the full repository should stage the file, run `pnpm agent-tools:plans --stamp`, then run `pnpm agent-tools:plans` to check it.
- **Not checked yet:** I could not run that check, and nobody else has reviewed the plan.
- **Not in this copy:** I saw no delivery plans and no register of requests. If your register has an entry for this request, its id should be added to the plan under `requests`.
