I put the plan in `delivery-plans/`, not at the path you gave. `strategic-plans/machines-at-home.md` is already the agreed strategic plan, and saving over it would destroy it. The new plan is the third delivery plan under it.

**New file: `.agent/plans/tiers/delivery-plans/machines-at-home-3.md`**

```markdown
---
id: new
type: DeliveryPlan
title: Every machine has its sheet on its page
version: new
state: named
place: 3
kind: new work
serves:
  id: new
  plan: 01a2b860-d955-73a4-83bb-089e1d4a43fd
advances:
  - id: new
    criterion: 01a2b860-d955-7f0a-8314-ed959bdd9820
criteria:
  - id: new
    text: A member can open the sheet of every machine from that machine's page on the website.
    proofs:
      - id: new
        kind: observation
        shows: the pages of all 31 machines, opened as a member would, each leading to the sheet of that machine
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Every machine has its sheet on its page

Each of the 31 machines will have the sheet that shows how to use it on its own page on the website. One member took a hedge cutter home, could not start it on a Sunday evening, and brought it back unused. The desk is shut from Saturday at four, so there was nobody to ask, and the sheet lay in the library's drawer. How the sheets will get onto the pages is open until this plan is the next to be written in full.

## Intent

Takes on the sheet of each machine, and the way to it from the machine's page. Leaves the trial of the machines and the count of their parts to the two plans before this one.

Open, for the owner: who asks the makers, and if only some of them refuse, does the whole plan end, or does it go on without their machines?

## Who gains

Members, who can look up how a machine works while they are at home with it, also when the desk is shut.
```

No existing file changes.

**What to know**
- **It is only `named`, like the second plan.** It gets its stages, checkpoints and first work plan when it is next in line. It needs no separate yes from you, because the strategic plan is agreed and still active.
- **It takes the third of the four delivery plans** that the strategic plan allows.
- **After saving,** run `pnpm agent-tools:plans --stamp`, which replaces each `new` with an id or version. Then stage the file and run `pnpm agent-tools:plans` to check it. I have not been able to run either.
- **I found no register of requests** in this copy. If yours has an entry for this request, give me its id and I will add it to the plan.

**What I need from you**
1. Who asks the makers?
2. If only some refuse, does the whole plan end, or does it go on without their machines? As you put it, every machine must have its sheet, so one refusal would already keep the plan from being finished. Going on without some machines would mean changing that criterion.

I suggest asking the makers now, even though the plan is third in line. Their answer can end it, so it is worth having before anyone plans the rest.
