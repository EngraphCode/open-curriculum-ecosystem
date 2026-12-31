I've written the plan as active, in third and last place under `used-at-home.md`. No other file changes. I couldn't run the plans check here, so it is unchecked.

**New file: `.agent/plans/tiers/strategic-plans/shown-before-it-goes-home.md`**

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
    text: Eight in ten of those who borrow a kind of tool for the first time have used it by the time they bring it back.
    proofs:
      - id: new
        kind: observation
        shows: the answers of these borrowers, each asked by the helpers at the desk on bringing the tool back, for one month
stopping_criteria:
  - id: new
    text: It ends if, after two months, as many of the tools lent to these first-time borrowers come back unused as before it began.
---

# Shown and tried before it goes home

Whoever borrows a kind of tool for the first time will be shown at the library how it is used, and will try it there once, before it goes home with them.

## Why

Mr Adeyemi had never held a router, nobody had shown him how it is used, and he did not dare to begin. Our own reading: others who borrow a kind of tool for the first time are held back in the same way, and a tool in good order does not help them. The other two plans under this initiative see to the tools, and neither sees to what the borrower knows. Until somebody does, such loans go on being wasted.

## Outcome

First-time borrowers can begin at home by themselves. Whoever has borrowed that kind of tool before takes it home as they do now.

Open, for the owner: how many of the tools lent to first-time borrowers come back unused now? The one in four that the initiative gives is for all tools. The stopping criterion compares with this number, so it is needed before the first borrower is shown a tool.

## Who gains

- **A member who borrows a kind of tool that they have never used**
  - **When:** They have it at home, with the job in front of them.
  - **Value:** Do the job that they borrowed it for.
  - **Happened:** On Saturday 26 December 2026 Mr Adeyemi brought the router back, and had not switched it on once.

## Impact

Our own reading: people take on jobs in their homes that they would have left undone, and the tool is back sooner for the next neighbour.
```

**What I need from you**

1. **Do you agree to this text?** Work under the plan waits for your yes. I left the `agreed` field out, because your yes has to cover the words as they stand.
2. **How many tools lent to first-time borrowers come back unused now?** You drop the plan if this doesn't improve, but the files only give one in four for all tools. If you have no figure, I suggest the helpers ask these borrowers at the desk for a few weeks before the showing starts.

**What to know before you say yes**

- **Six plans at once:** this is the sixth active plan, and the planning rules suggest a look at the whole above five. I would go on, because neither of the other two plans under this initiative would have helped Mr Adeyemi. The showing does need the helpers' time, as do the sharpening and the two evenings.
- **Tools brought to the door:** as you worded it, somebody who has a heavy tool delivered must still come to the library once first, if that kind is new to them.
- **Machines that work at home:** that plan counts used machines too, so showing people a machine may raise its result as well. A good figure there won't tell you which plan brought it about.

**When you save it:** leave each `new` as it is, and have somebody run `pnpm agent-tools:plans --stamp`, which fills in the ids and the version. Then run `pnpm agent-tools:plans` to check the plan. This copy has no register of your requests, so the plan names none.
