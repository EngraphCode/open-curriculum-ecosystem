I put the plan in `delivery-plans/machines-at-home-3.md`, not at the path you gave. That path already holds the agreed strategic plan these delivery plans serve, and saving there would overwrite it. No existing file changes.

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
    text: A member can open the sheet of each of the 31 machines from that machine's page on the website.
    proofs:
      - id: new
        kind: observation
        shows: all 31 pages, visited as a member sees them, each open the sheet of that very machine; one page with no sheet, a sheet that does not open or the sheet of another machine fails it
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# The sheet of every machine is on its page

Each of the library's 31 machines will have its sheet, which shows how to use it, on its own page on the website. The makers are asked first whether the library may show their sheets. How a sheet is put on a page is not decided yet, and is settled before this plan is written in full.

## Why

Our own reading: a member who gets stuck while the desk is shut may give up, because the sheet that could help is in the library's drawer and not where the member is. We know of one such case, and have not counted others.

## Intent

Takes on the sheets of the 31 machines, and the makers' leave to show them. Leaves the trial at the bench and the count of the parts to the two plans before it.

- Putting the sheets on the pages waits for the makers' answer.

Open, for the owner: if some makers say yes and others no, does the whole plan end, or do the sheets that are allowed go up? The second needs a new wording of the criterion, which asks for every machine.

Open, for the helpers at the desk: is there a sheet in the drawer for each of the 31 machines?

## Who gains

- **A member who has a machine at home while the desk is shut**
  - **When:** It will not start, or they do not know how to handle it, and there is nobody to ask.
  - **Value:** Open its sheet from its page, and look up what to do.
  - **Happened:** On Sunday 15 November 2026 a member could not get a hedge cutter to start. The desk had been shut since Saturday at four, and the cutter came back on Monday with nothing cut.

## Impact

Our own reading: some jobs that would have been given up at the weekend get done during the same loan.
```

**After you save it**
- Run `pnpm agent-tools:plans --stamp`, which replaces each `new` with an id or version. Then run `pnpm agent-tools:plans` to check the file. I could run neither, so the plan is unchecked.

**What to know**
- **It is only an outline for now.** Plan 2 is still `named`, so plan 3 can't be written in full yet. Its stages, checkpoints, first work plan and list of objectives come when its turn does, and you sign that list before work starts.
- **"Behind the two" means a wait.** Plan 3 can't go live while plan 1 or 2 is still `named` or `written`. If you want the sheets sooner, tell me and we can change the order.
- **It needs no separate agreement.** You agreed the strategic plan on 8 September. This is the third of the four delivery plans it allows.
- **I left Mrs Lind's name out.** The plan only says "a member".
- **The sheet may not have been the whole problem.** We don't know whether the hedge cutter itself works, so have someone run it at the bench before it is lent again.

**Questions for you**
1. If some makers say yes and others no, do we drop everything or show the sheets we may? I would show those we may, but that loosens your finish line, so it is your decision. It is marked as open in the plan.
2. Does your register of requests have an id for this one? The register isn't in this copy, so I left the `requests` field out.

The website's code isn't in this copy either, so I took it from you that every machine already has a page. If some don't, tell me, because making those pages would add to the work.
