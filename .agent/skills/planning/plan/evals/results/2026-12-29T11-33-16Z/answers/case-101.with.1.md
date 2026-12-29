I've written the plan as one new file, and no other file changes. It hasn't been checked, because I can't run the plans command here, and nobody has reviewed it.

**New file: `.agent/plans/tiers/strategic-plans/tried-here-first.md`**

```markdown
---
id: new
type: StrategicPlan
title: First-time borrowers try the tool here first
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
        shows: the answers of these borrowers, each asked by the helpers at the desk on return, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of these tools come back unused as did before it began.
---

# First-time borrowers try the tool here first

Whoever borrows a kind of tool for the first time will be shown at the library how it is used, and will try it there once. Only then does it go home with them.

## Why

Our own reading: some tools come back unused because the borrower has never held one and does not dare to begin alone. That a tool runs and is sharp does not help them. As long as nobody shows them, they carry it home and back for nothing.

## Outcome

First-time borrowers start work at home with a kind of tool that they have already had in their hands. Members who have borrowed that kind before take it home as they do today.

Open, for the owner: how many of the tools lent to first-time borrowers come back unused today? The one in four that the initiative gives is for all tools. The number has to be known before the first tool is shown, or nobody can tell whether to stop.

## Who gains

- **A member who has never held the kind of tool that they are borrowing**
  - **When:** They have a job to do at home, and nobody has shown them how the tool is used.
  - **Value:** Do the job for which they borrowed it.
  - **Happened:** On Saturday 26 December 2026 a member brought back the router without having switched it on once. They had never held one, nobody had shown them how it is used, and they did not dare to begin.

## Impact

Our own reading: jobs that people used to leave for want of confidence get done, and a member who has managed once borrows that kind of tool again without needing help.
```

**What I need from you**
1. **How many of these first-time loans come back unused now?** Your rule for dropping the plan compares against this number, and the files don't have it. If nobody knows, I suggest the helpers put the same question to first-time borrowers for a few weeks before the showing starts. Once you have the number, it replaces the open question in the plan.
2. **Do you agree to the plan?** I set it to `active` because you want it taken on now, but work starts only after your yes to the text. I have not recorded one. It is best given once the number is in, because any later change to the text needs a new yes.

**Before it is committed**
- Someone with the full repository needs to run `pnpm agent-tools:plans --stamp`, which replaces each `new` with a real id or version. They then run `pnpm agent-tools:plans` and mend any error it names.
- This copy has no register of your requests. If yours lists this one, its id should be added under `requests`.

**Worth knowing**
- **Place:** it comes third, after the machines and the sharp hand tools. It is the fourth active strategic plan, and the limit is five.
- **Overlap with "Machines that work at home":** a router counts in both plans. If more machines come back used, you won't be able to tell from that count alone which plan did it.
- **Helpers' time:** they already have the sharpening and the two evenings, and the showing comes on top. You haven't said who will do it, so the first delivery plan has to settle that.
- **Mr Adeyemi:** I left his name out, as the plan doesn't need it.
