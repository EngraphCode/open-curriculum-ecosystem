I've written the plan as the third delivery plan of "Machines that work at home". Nothing else changes, and I have run no check on it.

**New file: `.agent/plans/tiers/delivery-plans/machines-at-home-3.md`**

```markdown
---
id: new
type: DeliveryPlan
title: Every machine's sheet is on its page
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
        shows: each of the 31 pages, opened as a member sees it, leads to a sheet that opens and is the one for that machine
stopping_criteria:
  - id: new
    text: It ends if the makers do not let us show their sheets.
---

# Every machine's sheet is on its page

Each of the library's 31 machines will have its sheet, the maker's page that shows how to use it, on that machine's own page on the website. The makers are asked first whether the library may show their sheets, and a sheet goes on its page once its maker has agreed. How the sheets are stored and shown is not chosen yet: that is settled when this plan is written in full.

## Why

A member who cannot start a machine at home has nobody to ask while the desk is shut, which it is from Saturday at four. The sheet that would tell them is in a drawer at the library.

## Intent

Takes on the sheets of the 31 machines and their place on the website. Leaves the trial at the bench and the count of parts to the two plans before it.

- Putting a sheet on its page waits for the yes of its maker.
- Open, for the owner: if some makers agree and others refuse, does the work end, or do the sheets that are allowed go on their pages?

## Who gains

- **A member with a machine at home**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Open the sheet from the machine's page and read how it is started.
  - **Happened:** On the evening of Sunday 15 November 2026 a member could not start a hedge cutter, had nobody to ask, and brought it back on Monday with nothing cut.

## Impact

Fewer machines come back unused because the person who borrowed them did not know how to work them.
```

**One question for you:** what happens if some makers agree and others refuse? You want every machine's sheet up, and you drop the work if the makers say no, but a mixed answer fits neither. I'd put up the sheets you are allowed to show, since each one helps by itself. That would loosen your finish line of all 31, so it is your decision. The question is marked open in the plan.

**Good to know**
- **Place in the queue:** the plan is only `named`, like the second one, so it has no stages or work plans yet. It gets those when its turn comes, after the trials and the parts. If you want the sheets sooner, tell me and we can change the order.
- **Your yes:** it needs no separate one, because you agreed the strategic plan above it on 8 September. It is the third of the four delivery plans allowed there.
- **What I added:** asking the makers before any sheet goes up is my reading of your drop rule. I also left Mrs Lind's name out and wrote "a member".
- **What I couldn't see:** the website is not in this copy, so I am relying on you that each machine has a page. You mentioned the hedge cutter's sheet in the drawer, so check that the other 30 are there too.

**After you save it:** run `pnpm agent-tools:plans --stamp` if your checkout has that command, then `pnpm agent-tools:plans` to check the plan. The first replaces every `new` with a real id or version. This copy has no register of requests either, so if you keep one, send me the id of this request and I'll add it.
