I've written this as a delivery plan, third in line under "Machines that work at home". The path you gave belongs to that strategic plan, which is agreed and stays exactly as it is. Delivery plans have their own folder, so save this one there. No existing file changes.

**New file: `.agent/plans/tiers/delivery-plans/machines-at-home-3.md`**

```markdown
---
id: new
type: DeliveryPlan
title: Every machine's sheet can be opened from its page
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
    text: A member can open the sheet of every one of the 31 machines from that machine's page on the website.
    proofs:
      - id: new
        kind: observation
        shows: all 31 pages, gone through one by one as a member sees them, each opening the sheet of its own machine
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Every machine's sheet can be opened from its page

The website will show, on the page of each of the library's 31 machines, the sheet that tells how to use it. The makers are asked first whether the library may show their sheets, since the work is dropped if they do not allow it. How a sheet gets onto its page is not chosen yet. That is designed before the first work plan is written.

## Why

The sheets lie in a drawer at the desk, and the desk is shut from Saturday at four. A member who takes a machine home for the weekend has neither the sheet nor anybody to ask.

## Intent

Takes on the sheets of the 31 machines and their place on the website. Leaves the trial at the bench and the count of parts to the two plans before this one.

- Putting the sheets on the pages waits for the makers' answers.
- Open, for the owner: if some makers agree and others refuse, does the work end, or do the sheets that are allowed go up? With one refusal, the criterion of all 31 cannot be met as it stands.
- Open, for the owner: does the drawer hold a sheet for each of the 31 machines, and if not, where does a missing one come from?

## Who gains

- **A member with a machine at home**
  - **When:** The machine will not start, or they do not know how to handle it, and nobody is at the desk.
  - **Value:** Open that machine's sheet from its page and follow it on the spot.
  - **Happened:** On Sunday evening, 15 November 2026, a member could not get the hedge cutter to start, and brought it back the next day without having cut anything.

## Impact

Fewer machines should come back unused only because the member did not know how to work them, and more of the jobs they were borrowed for get done.
```

**Two questions for you**

Both are in the plan as open, and neither stops you saving it:

1. **What if only some makers refuse?** You settled that we drop it if the makers say no, but one refusal already makes "every machine" impossible. I would put up the sheets that are allowed, but that loosens your finish line, so it is your decision.
2. **Are all 31 sheets in the drawer?** I only know of the hedge cutter's.

**Before you commit it**

- Run `pnpm agent-tools:plans --stamp`, which replaces each `new` with a real id and version. Then run `pnpm agent-tools:plans` to check the file. I have run neither.
- I found no register of requests in this copy. If you keep one, send me the id of this request and I'll add it to the plan.

**What the plan's place means**

- **Start:** it is only `named`, so no work starts under it yet. It gets its checkpoints and first work plan when its turn comes, after the trials (live now) and the parts.
- **Agreement:** it needs no separate yes, because the strategic plan above it is agreed.
- **Room left:** it is the third of the four delivery plans that the strategic plan allows.

I left Mrs Lind's name out and wrote "a member". I took "Monday" to be 16 November, going by your clock.
