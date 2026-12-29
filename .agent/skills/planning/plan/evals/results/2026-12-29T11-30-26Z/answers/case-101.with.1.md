I've written the plan as the third and last one under `used-at-home.md`. It is `active`, since you want it now. That makes four active strategic plans, and the limit is five. No existing file needs to change.

**New file: `.agent/plans/tiers/strategic-plans/shown-before-lent.md`**

```markdown
---
id: new
type: StrategicPlan
title: Shown and tried before it goes home
version: new
state: active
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
        shows: the answers of these members, each asked by the helpers at the desk when the tool comes back, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of these tools come back unused as did when this plan was written.
---

# Shown and tried before it goes home

Whoever borrows a kind of tool for the first time will be shown at the library how it is used, and will try it there once. Only then does it go home with them. This holds for every kind of tool, with a motor or without, and for each member at their first loan of that kind.

Open, for the owner: how many of the tools lent to first-time borrowers come back unused now? The count of one in four is for all loans. Without a number for these alone, nobody can tell after two months whether to stop. If there is none, it has to be counted before the first tool is shown.

Open, for the owner: who shows the tools, and at which hours?

## Why

Our own reading: what happened to one member happens to others too. That member had never held a router, nobody had shown them how it is used, and they did not dare to begin. A tool can be sharp, complete and in good order, and still lie unused for this reason. As long as nobody shows it, the first loan of an unfamiliar tool may be wasted.

## Outcome

Members have handled an unfamiliar tool once before they are alone with it, and most of them go on to use it at home.

## Who gains

- **A member who has never held the kind of tool that they are borrowing**
  - **When:** They stand before the job at home, and nobody is there to show them how to begin.
  - **Value:** Do the job for which they borrowed it.
  - **Happened:** On Saturday 26 December 2026 a member brought back a router that they had not switched on once.

## Impact

Our own reading: members take on repairs that they would have left alone, and an unfamiliar tool is no longer a reason to give up a job.
```

**What I need from you**

1. **How many tools lent to first-time borrowers come back unused now?** Your rule for dropping the plan depends on this number, and the plans only give one in four for all loans. If you don't have it, I suggest the helpers count it before the first tool is shown.
2. **Who shows the tools, and when?** The helpers already have the sharpening and the two evenings under the other plans, so this could stretch them.
3. **Do you agree to the plan?** I left out the `agreed` entry because you haven't seen this text until now. No work under the plan starts until you say yes. The answers to 1 and 2 will change the page, so it is best to settle them first and then agree to the final text.

**Good to know**

- **Mr Adeyemi:** I left the name out. The plan says only "a member".
- **Overlap:** a router also counts under "Machines that work at home", which makes sure that each machine runs and has its parts. This plan covers knowing how to handle a tool. If more machines come back used, both plans may have helped. The helpers can ask one question at the desk for both.
- **After saving:** each `new` is a placeholder. Whoever looks after the repository should run `pnpm agent-tools:plans --stamp`, which fills in the ids and the version, and then the check itself. I could run neither, and nobody else has reviewed the plan.
- **Not seen:** this copy has no register of your requests, so the plan names none.
