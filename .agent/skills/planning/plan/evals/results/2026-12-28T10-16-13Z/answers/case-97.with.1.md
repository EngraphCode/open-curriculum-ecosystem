I've put the plan in a file of its own, `delivery-plans/machines-at-home-3.md`. The path you gave is the strategic plan, which you agreed on 8 September, and I read "under" as "serving it". No existing file changes.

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
        shows: the page of each of the 31 machines, looked at as a member sees it, opens the sheet for that very machine
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Every machine has its sheet on its page

The sheet that shows how to use a machine will open from that machine's page on the library's website, for all 31 machines. The sheets are now kept in a drawer at the desk. The makers are asked first whether the library may show them. How the sheets are put on the pages is not chosen yet, and is settled before this plan is written in full.

## Why

A member who cannot start a machine at home has nobody to ask once the desk has shut, which it does on Saturday at four. The instructions exist, but only where the member is not.

## Intent

Takes on the sheets the library already has, and their place on the website. Leaves the trial at the bench and the count of parts to the two plans before this one.

- Showing a maker's sheet waits for that maker's yes.

Open, for the owner: if some makers say yes and others say no, does the whole plan end, or does it go on with fewer than 31 machines?

## Who gains

- **A member who has a machine at home**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Read how it is started, there and then, and try again.
  - **Happened:** On Sunday 15 November 2026 a member could not start a hedge cutter, and brought it back the next day with nothing cut.

## Impact

Fewer machines come back unused, and fewer weekend jobs are left undone for want of a page of instructions.
```

**Your decision**
- What happens if only some makers refuse? Your finish line needs all 31 sheets, and your rule for dropping the plan doesn't cover a mixed answer. I suggest going on with the sheets you may show, because each one helps whoever borrows that machine. That would loosen your finish line, so I left it as an open question in the plan.

**What to know**
- **It is only `named` for now.** Plan 1 is live and plan 2 is not yet written in full, so this one has no stages, checkpoints or work plans. It can't go live until plan 2 has at least started. If you want the makers asked sooner, tell me and we can look at the order again.
- **It needs no separate yes from you.** It comes under the strategic plan you agreed, and is the third of the four delivery plans that plan allows.
- **I left out Mrs Lind's name.** The plan says "a member". I took "Monday" to be 16 November, going by your clock.
- **I couldn't check the website or the drawer.** This copy of the repository has no website code. Before the plan is written in full, confirm that all 31 machines have a page and a sheet.
- **The plan hasn't been checked yet.** After saving, run the plans command with `--stamp`, which replaces each `new` with a real id or version. Then stage the file and run the command again without `--stamp` to check it.
- **I found no register of your requests here**, so the plan names none. If you keep one, send me the id for this request and I'll add it.
