I read your path as the strategic plan that this one serves: that file already exists, and its two delivery plans are in `delivery-plans/`. So this is a new file, the third in order. No existing file changes.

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
    text: A member can open the sheet of every one of the 31 machines from that machine's page on the website.
    proofs:
      - id: new
        kind: observation
        shows: all 31 pages, opened on the public website as a member sees them, each open the sheet of that very machine; one sheet that is missing, wrong or does not open fails it
stopping_criteria:
  - id: new
    text: It ends if the makers do not let us show their sheets.
---

# The sheet of every machine is on its page

The library lends 31 machines, and each has a sheet from its maker that shows how to use it. Each sheet will be put on the page of its machine on the library's website. The sheets belong to the makers, so the work depends on their leave to show them. How the sheets are put on the pages is not settled yet.

## Why

In November 2026 a member brought a hedge cutter back without having cut anything. It would not start for them at home, and nobody was there to ask, because the desk is shut from Saturday at four. The sheet that shows how lay in the library's drawer the whole time. Our own reading: while the sheets stay in the drawer, the same can happen with any other machine at a weekend.

## Intent

Takes on the sheets of the 31 machines, and the leave of their makers to show them. Leaves the trial at the bench and the count of the parts to the two plans before this one.

Open, for the owner: if some makers say yes and others say no, does the whole work end, or do the sheets that are allowed still go up? In the second case the criterion of all 31 machines has to change.

Open, for the owner: who asks the makers?

## Who gains

- **A member at home with a borrowed machine**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Look up how it is done, there and then, without anybody from the library.
  - **Happened:** On Sunday evening, 15 November 2026, a member could not start a hedge cutter and had nobody to ask.

## Impact

Our own reading, which nobody told us: fewer jobs at home are put off, and fewer machines come back unused because a member did not know how to work them.
```

**Two questions for you**

1. **What happens if only some makers refuse?** You finish at all 31 machines and drop it if the makers say no, but one refusal alone would make 31 impossible. I recommend putting up the sheets that are allowed, since each one helps by itself. That would loosen your finish line, so it needs your word.
2. **Who asks the makers?** I would ask them before anything is built, because their answer can end the work.

**What to know about the plan**

- **It is only an outline for now.** Its state is `named`, like the second plan. The steps get written when its turn comes, and how the sheets go on the pages must be settled by then. The website's code isn't in the copy I can read.
- **It needs no new agreement from you.** You agreed the strategic plan on 8 September. Before work starts, though, you sign a short list of objectives for this plan. This is the third of the four delivery plans that the strategic plan allows.
- **I left Mrs Lind's name out,** in case the repository is public. I took "Monday" to be 16 November, so the Sunday is the 15th.

**After you save it**

- **Stamp and check it:** run `pnpm agent-tools:plans --stamp`, which replaces each `new` with an id or a version. Then stage the file and run `pnpm agent-tools:plans` to check it. I could run neither, so the plan is unchecked.
- **Add the request id if you have one:** I found no register of requests here. If you keep one, send me the id of this request and I will give you the lines to add.
