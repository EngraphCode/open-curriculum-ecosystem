I've written this as a new file, `.agent/plans/tiers/delivery-plans/machines-at-home-3.md`. The path you gave already holds the strategic plan "Machines that work at home", and saving there would overwrite it. The new plan serves that strategic plan and is third in its order. No existing file changes.

**`.agent/plans/tiers/delivery-plans/machines-at-home-3.md`**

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
    text: A member can open the sheet of each of the 31 machines from that machine's page on the website.
    proofs:
      - id: new
        kind: observation
        shows: all 31 pages, opened on the website as a member sees them, each lead to a sheet that opens and is for that machine; one sheet that is missing, does not open or is for another machine fails it
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Every machine has its sheet on its page

The page of each of the library's 31 machines on the website will lead to the sheet that shows how to use that machine. A member at home can then open it at any hour. The makers are asked first whether the library may show their sheets, and no sheet goes up without that permission. How the sheets are put on the pages is not settled yet.

## Why

In November 2026 a member took a hedge cutter home, could not start it on a Sunday evening, and brought it back on the Monday without having cut anything. The desk is shut from Saturday at four, so there was nobody to ask. The sheet that shows how to start it was in the library's drawer the whole time. That is one event. Our own reading: the same can happen with any machine whose sheet stays in the drawer, and it will go on happening at weekends if nothing is done.

## Intent

Takes on the sheets of the 31 machines, the makers' permission to show them, and the way to each sheet from its machine's page. Leaves the trial at the bench and the count of parts to the two plans before this one.

Open, for the owner: if some makers agree and others refuse, does the work end, or go on for the machines whose makers agreed? As it stands, one refusal is enough to keep the criterion from being met.

Open, for the owner: does a page show the library's own copy of a sheet, or link to the maker's copy on the maker's website? The request to the makers depends on the answer.

Open, for the helpers at the desk: is there a sheet in the drawer for each of the 31 machines? Only the hedge cutter's is known to be there.

## Who gains

- **A member who has a machine at home**
  - **When:** They cannot get it to work, and the desk is shut.
  - **Value:** Read on the website how that machine is started and used.
  - **Happened:** On Sunday 15 November 2026 a member could not start a hedge cutter, and had nobody to ask.

## Impact

Our own reading: a member who gets stuck at the weekend can still finish the job that weekend, and does not make a trip to the desk with a machine that did nothing.
```

**Before you commit**
- **Stamp and check:** the `new` values are placeholders. Stage the file, run `pnpm agent-tools:plans --stamp`, then `pnpm agent-tools:plans`. I couldn't run either, so the plan is unchecked. If those commands live in another checkout, add `--root tool-library=<full path to your tiers folder>`.
- **Request id:** I found no register of requests in this copy. If yours has an entry for this request, give me its id and I'll add it to the plan.

**What to know about the plan**
- **It is an outline for now.** Plan 2, on the parts, is itself still only named, so this one has no stages, checkpoints or work plans yet. They get written when its turn comes, along with a short list of objectives for you to sign before work starts.
- **It needs no separate agreement.** The strategic plan is already agreed, and it promises that each machine "can be understood". This is the third of the four delivery plans it allows.
- **I left out Mrs Lind's name.** I took "Monday" to be 16 November, so please correct the date if that's wrong.
- **I couldn't see the website's code.** I took your word that each machine already has a page. If some don't, making them is extra work that this plan doesn't cover.

**What I need from you**
1. If some makers refuse, do we drop the whole plan or go on with the rest? I'd go on: each sheet helps the members who borrow that machine. That would loosen your "every machine" finish line, so I left it open.
2. Should the pages show our own copy or link to the maker's? I'd ask the makers for permission to show our own copy, because a link breaks when a maker moves the file.
