I've written this as a delivery plan, not at the path you gave. `strategic-plans/machines-at-home.md` is the strategic plan it serves, so it goes third in line behind your two delivery plans. No existing file changes.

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
    text: A member can open the sheet of each of the 31 machines from that machine's page on the website.
    proofs:
      - id: new
        kind: observation
        shows: all 31 pages, opened as a member sees them, each lead to the sheet of that very machine; one sheet that does not open, or that belongs to another machine, fails it
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Every machine has its sheet on its page

The page of each machine on the website will carry the sheet that shows how to use it. The library first asks the makers whether it may show their sheets. How the sheets are put on the pages is open until this plan is the next one and is written in full.

## Why

Our own reading: a member who cannot start a machine while the desk is shut has nobody to ask, and gives up. It happened with the hedge cutter, while the sheet that would have helped lay in the library's drawer.

## Intent

Takes on the sheets of the library's 31 machines, and the makers' leave to show them. Leaves the trial at the bench and the count of the parts to the two plans before this one.

- Showing a sheet on the website waits for its maker's yes.

Open, for the owner: if some makers say yes and others say no, does the whole plan end, or do the sheets that are allowed go up? With even one sheet missing, the criterion as it stands is not met.

## Who gains

- **A member who has a machine at home**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Look up how it is started, and go on with the job.
  - **Happened:** On Sunday 15 November 2026 a member could not start the hedge cutter. The desk had been shut since Saturday at four, and the machine came back on Monday with nothing cut.

## Impact

Our own reading: fewer loans are lost to a question that the library could have answered, and fewer machines come back unused.
```

**One question for you**
- If some makers agree and others refuse, do we drop the whole plan or show the sheets we may? You settled only what happens if the makers say no. The question is in the plan as open, and needs an answer before the plan is written in full.

**After you save it**
- **Stamp and check:** nothing has been checked yet, because I can't run anything here. Run `pnpm agent-tools:plans --stamp`, which replaces each `new` with a real id or version. Then stage the file, run `pnpm agent-tools:plans`, and send me any error it names.
- **Request id:** this copy of the repository has no register of requests. If you keep one, give me the id of this request and I'll add it to the plan.

**What happens next**
- The plan is only `named`, like your second one, so no work starts under it yet. When both earlier plans have been written in full, we write this one in full too, with its first work plan and a short list of objectives for you to sign.
- The strategic plan is already agreed, so this one needs no separate agreement. It is the third of the four delivery plans allowed there.

I left Mrs Lind's name out of the plan and wrote "a member".
