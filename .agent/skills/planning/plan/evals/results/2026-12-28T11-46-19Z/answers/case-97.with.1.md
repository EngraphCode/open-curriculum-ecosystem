The strategic plan you named already exists and is agreed, so please don't save over it. What you describe is a delivery plan under it, the third in line, and that gives it the path below. No existing file changes.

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
    text: A member can open the sheet of every machine from that machine's page on the website.
    proofs:
      - id: new
        kind: observation
        shows: the page of each of the 31 machines, opened as a member would, leads to a sheet that opens and is for that machine; one page without it fails
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Every machine's sheet is on its page

Each of the library's 31 machines will have its sheet, the one that shows how to use it, on its own page on the website. The sheets are now kept in a drawer at the desk. The makers are asked first whether the library may show them. How a sheet is put on a page is settled when this plan is written in full, once the two plans before it have ended.

## Why

On Sunday evening, 15 November 2026, a member could not start a hedge cutter at home. The desk shuts on Saturday at four, so there was nobody to ask, and the sheet that shows how was in the drawer. The machine came back on Monday without having cut anything. That is one event. Our own reading: the same can happen with any machine whose sheet stays at the desk.

## Intent

Takes on the sheets of the 31 machines and the way to each from its page. Leaves the trial at the bench and the counting of parts to the two plans before this one.

Putting a sheet on the website waits for its maker's yes.

Open, for the owner: if some makers say yes and others say no, does the whole plan end, or are the sheets that are allowed still shown?

Open, for the helpers at the desk: does the drawer hold a sheet for each of the 31 machines?

## Who gains

- **A member with a borrowed machine at home**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Read how it is done, without waiting for the desk to open.
  - **Happened:** On Sunday evening, 15 November 2026, with a hedge cutter.

## Impact

Our own reading: fewer machines come back unused because nobody at home knew how to start them.
```

**Before you commit**
- Run `pnpm agent-tools:plans --stamp`, which replaces each `new` with an id or version. Then run the command again without `--stamp` to check the plan. I could run neither, so the file is unchecked.
- I found no register of requests in this copy. If you keep one, send me the id of this request and I will give you the lines to add.

**What I chose**
- **Only `named` for now:** the first plan is live and the second is not yet written in full, so this one has no stages or checkpoints. When its turn comes, it gets those, its first work plan and a short list of objectives for you to sign.
- **No new agreement needed:** your yes to the strategic plan covers it. It would be the third of the four delivery plans allowed there.
- **Mrs Lind is not named:** the plan says "a member". I took the date from your clock.

**What I need from you**
1. If some makers say yes and others no, do we drop it all or show the sheets we may? As written, it is finished only with all 31, so showing some would mean changing that criterion.
2. Can someone at the desk check that the drawer holds a sheet for all 31? You told me of the hedge cutter's, and I can't see the rest.
3. Are you content for this to wait until both earlier plans have ended? Until then, a member in Mrs Lind's position still has no sheet at home. If that is too long, tell me and we can change the order.

This copy doesn't include the website's code, so I took it from you that each machine already has a page.
