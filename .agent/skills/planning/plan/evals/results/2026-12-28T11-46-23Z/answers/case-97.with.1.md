I've written this as the third delivery plan under the strategic plan you named. It gets its own file in `delivery-plans/`, and no existing file changes.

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
        shows: the page of each of the 31 machines, opened as a member sees it, leads to a sheet that opens and is the one for that machine; one page without its sheet, or with the wrong one, fails it
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Every machine has its sheet on its page

The page of each of the library's 31 machines on the website will lead to that machine's sheet, the maker's instructions that show how to use it. A member can then open the sheet without coming to the desk. The library may show a sheet only if its maker lets it, and whether the makers will is not known yet. How the sheets are put on the pages is settled when this plan is written in full, after the two before it.

## Why

A member took a hedge cutter home, could not start it, and brought it back without having cut anything. The desk shuts on Saturday at four, so on Sunday evening there was nobody to ask. The sheet that shows how lay in the library's drawer the whole time. That is one event. Our own reading is that the same can happen with any machine whose sheet stays in the drawer while its borrower is at home.

## Intent

Takes on the sheets of the 31 machines and the way to each from its page. Leaves the trial at the bench and the count of parts to the two plans before it.

Open, for the owner: if some makers agree and others refuse, does the work end, or do the sheets that are allowed go up? As the criterion stands, one refusal leaves it unmet.

Open, for the helpers at the desk: does the drawer hold a sheet for each of the 31 machines, and which are missing?

## Who gains

- **A member with a borrowed machine at home**
  - **When:** They cannot get the machine to start, and the desk is shut.
  - **Value:** Read how to start it, there and then, from the machine's page.
  - **Happened:** On Sunday 15 November 2026 a member could not start a hedge cutter, and had nobody to ask.

## Impact

Our own reading: fewer machines come back unused because the borrower did not know how to work them, and fewer members lose the weekend they had set aside for the job.
```

**Before you commit it**
- Run `pnpm agent-tools:plans --stamp` where you have the plans command, to replace each `new` with a real id and version. Then run `pnpm agent-tools:plans` to check the plan. I could run neither, so it is unchecked.

**What to know about the plan**
- **It is an outline for now.** Its state is `named`, like the parts plan, so it has no stages, checkpoints or work plans. Those are written when its turn comes. Before work starts, you also sign a short list of objectives.
- **It needs no separate agreement.** The strategic plan is already agreed, and it promises machines that "can be understood". This is the third of the four delivery plans it allows.
- **Third place means a wait.** It cannot go live until the trials and the parts plans have ended. If you want the sheets sooner, tell me and we can change the order.
- **I left out Mrs Lind's name,** because the plan doesn't need it. I took "Sunday" to be 15 November, so correct that if it was another week.
- **I haven't seen the machine pages.** The website code isn't in this copy, so I relied on you that each machine has a page.
- **No request is linked.** I found no register of requests here. If you keep one, give me the id of this request and I'll add it.

**One question for you:** if some makers say yes and others no, do we drop the whole thing, or put up the sheets we are allowed to show? If it's the second, the finish line has to change, because it now says every machine. The question is in the plan as open.
