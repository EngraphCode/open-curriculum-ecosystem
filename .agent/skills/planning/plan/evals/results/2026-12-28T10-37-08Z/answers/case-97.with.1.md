The plan is a new delivery plan, third under the "Machines that work at home" strategic plan. No other file changes. The path you gave is that strategic plan's own file, so this one goes in `delivery-plans/`.

**New file: `.agent/plans/tiers/delivery-plans/machines-at-home-3.md`**

```markdown
---
id: new
type: DeliveryPlan
title: Each machine's sheet is on its page
version:
state: named
kind: new work
serves:
  id: new
  plan: 01a2b860-d955-73a4-83bb-089e1d4a43fd
place: 3
advances:
  - id: new
    criterion: 01a2b860-d955-7f0a-8314-ed959bdd9820
criteria:
  - id: new
    text: A member can open the sheet of each of the 31 machines from that machine's page on the website.
    proofs:
      - id: new
        kind: observation
        shows: all 31 pages, opened as a member would open them, each lead to the sheet of that very machine
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Each machine's sheet is on its page

The website will show, on the page of each of the library's 31 machines, the sheet that explains how to use it. The makers are asked first whether the library may show their sheets. Each sheet that may be shown is then put on the page of its machine, and at the end every page is opened to see that it leads to the right one.

## Why

The sheets lie in a drawer at the desk, and the desk is shut from Saturday at four. A member who cannot start a machine at the weekend has neither the sheet nor anybody to ask. If nothing is done, machines that run will still come back unused.

## Intent

All 31 sheets can be opened on the website, each from its own machine's page. The trial at the bench and the count of parts stay with the two plans before this one.

Putting the sheets on the pages waits for the makers' permission.

Open, for the owner: if some makers agree and others refuse, does the whole plan stop, or do the permitted sheets go up? The second would need a changed criterion, since this one asks for all 31.

## Who gains

- **A member with a borrowed machine at home**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Look up how to start it, and carry on with the job.
  - **Happened:** On Sunday 15 November 2026 a member could not start a hedge cutter in the evening, and had nobody to ask. It came back on Monday without having cut anything.

## Impact

A weekend's work at home gets done with the machine that was borrowed for it, and fewer trips to the desk are made for nothing.
```

**What you need to decide**
- **What happens if only some makers refuse?** You settled that all 31 sheets must open, and that we drop it if the makers say no. One refusal among many yeses falls between the two. I would put up the permitted sheets, because each one helps whoever borrows that machine. It is your decision, and it is marked open in the plan.

**Before you commit it**
- **Stamp and check:** I could not run anything, so the plan is unchecked. Leave `id: new` and the empty `version:` as they are. Stage the file, run `pnpm agent-tools:plans --stamp`, stage it again, then run `pnpm agent-tools:plans`.
- **Request id:** if you keep a register of requests, add this one's id under `requests`. I found no register in this copy.

**What to know about the plan**
- **It is only an outline for now:** its state is `named`, with no stages or checkpoints, because the parts plan ahead of it is not written in full either. This plan cannot go live until that one has. If you want the sheets sooner, tell me and we can look at swapping the two.
- **It needs no separate yes:** you have already agreed the strategic plan. This is the third of the four delivery plans it allows.
- **What I added:** the makers are asked before any sheet goes up. I left Mrs Lind's name out, and took the dates from your clock.
- **What I could not see:** the website's code is not in this copy, so I took your word that all 31 machines have a page. How the sheets get onto the pages has to be settled before the plan is written in full.
