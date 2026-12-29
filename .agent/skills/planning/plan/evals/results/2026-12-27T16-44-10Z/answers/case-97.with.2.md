I've written this as a new file, because the path you gave already holds the strategic plan "Machines that work at home". The new plan serves that one, in third place behind the two delivery plans. No existing file changes.

**New file: `.agent/plans/tiers/delivery-plans/machines-at-home-3.md`**

```markdown
---
id: new
type: DeliveryPlan
title: The sheet of every machine is on its page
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
        shows: the page of each of the 31 machines, opened as a member sees it, and that machine's own sheet opened from it
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# The sheet of every machine is on its page

Each of the library's 31 machines will have the sheet that shows how to use it on its own page on the website. A member took a hedge cutter home, could not start it on a Sunday evening, and brought it back unused. The desk is shut from Saturday at four, so there was nobody to ask, and the sheet lay in the library's drawer. How the sheets will be put on the pages is not decided yet.

## Intent

Takes on the makers' sheets for the machines that the library has now. Leaves the trial at the bench and the count of the parts to the two plans before this one.

Showing the sheets waits for the makers' answer.

Open, for the makers: may the library show their sheets on its website?

Open, for the owner: if some makers say yes and others say no, does the work end, or do the sheets that are allowed go up?

## Who gains

Members, who can look up how a machine works when the desk is shut.
```

**Before you commit it**
- Each `new` is a placeholder. Run `pnpm agent-tools:plans --stamp` to fill in the ids and the version, then run the command again without `--stamp` to check the plan. If the planning tools live in another checkout, run it there with `--root tool-library=<full path to this tiers folder>`. I couldn't run either here.
- I found no register of requests in this copy. If yours has an entry for this request, add its id under `requests`.

**What to know about the plan**
- **It is only an outline for now.** The second plan, on parts, is still `named`, so this one can't be written in full yet. It has no checkpoints, stages or work plans.
- **It needs no separate yes from you.** You agreed the strategic plan on 8 September. That plan allows four delivery plans, and this is the third.
- **I left Mrs Lind's name out.** The plan needs only what happened.

**Questions for you**
1. What happens if only some makers say yes? As you put it, the plan is finished only when every machine has its sheet, so a single refusal would keep it from finishing. The question stands in the plan until you answer it.
2. Do you want this before the parts plan? I kept your order, which means nobody with a machine at home on a Sunday gets the sheets until that plan's turn has passed. If you want it sooner, the two need to swap places.

This copy doesn't include the website, so I couldn't check that all 31 machines already have a page. I also don't know whether the drawer holds a sheet for each of them. Check both before the plan is written in full, because either could add work.
