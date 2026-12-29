I've written this as the third delivery plan under "Machines that work at home". The path you gave is that strategic plan itself, so the new file goes in `delivery-plans/` and points up to it. No existing file changes. I haven't run the plan check, because I can't run anything here.

**New file: `.agent/plans/tiers/delivery-plans/machines-at-home-3.md`**

```markdown
---
id: new
type: DeliveryPlan
title: The sheet of every machine opens from its page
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
        shows: the page of each of the 31 machines, opened as a member would open it, leads to the sheet of that very machine
stopping_criteria:
  - id: new
    text: It ends if the makers do not let us show their sheets.
---

# The sheet of every machine opens from its page

Each of the library's 31 machines has a sheet that shows how to use it. A member will be able to open that sheet from the machine's own page on the website. The sheets are the makers' work, so whether the library may show them decides whether this goes ahead. How the sheets get onto the pages is not decided yet. Whoever writes this plan in full settles that, once it is the next one.

## Why

The sheet for a machine is kept in a drawer at the desk, and the desk is shut from Saturday at four. A member who gets stuck at home after that has no sheet and nobody to ask. As long as that is so, machines will come back unused for want of a page of instructions.

## Intent

Takes on the 31 sheets and the way to each one from its machine's page. Leaves the trial at the bench and the count of parts to the two plans before this one.

Open, for the owner: what happens if some makers let us show their sheets and others do not?

## Who gains

- **A member at home with a borrowed machine**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Read how to start it, there and then.
  - **Happened:** On the evening of Sunday 15 November 2026 a member could not start a hedge cutter, and had nobody to ask.

## Impact

Fewer machines come back on Monday with the job at home still not done.
```

**Before you commit it**
- **Stamp and check:** run `pnpm agent-tools:plans --stamp`, then the same command without `--stamp`. The first fills in each `new`. If you run it from another checkout, add `--root tool-library=<full path to this tiers folder>`.
- **It is only an outline for now:** its state is `named`, like the parts plan ahead of it. It gets its stages and first work plan when it is next, and can't go live while the parts plan is still `named` or `written`.
- **No new agreement is needed:** you agreed the strategic plan on 8 September, and that covers this one.
- **Mrs Lind is "a member" in the plan:** the file doesn't need her name.

**One question for you**
- What happens if some makers say yes and others say no? You finish only when all 31 sheets open, and you drop it if the makers refuse, but a mixed answer fits neither. The question is in the plan as open.

**Two things I couldn't confirm**
- **All 31 sheets:** you told me about the hedge cutter's sheet, and I took it that every machine has one. A look through the drawer would settle it.
- **The machine pages:** this copy of the repository has no website code, so I relied on your word that each machine has a page.

I'd write to the makers now, without waiting for the parts plan. Their answer could end this work, and it costs little to ask.
