The delivery plan belongs in its own file, because `strategic-plans/machines-at-home.md` is the parent it serves. It is number 3, behind the two that are there. No existing file changes.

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
        shows: on the website, as a member sees it, the page of each of the 31 machines opens the sheet for that machine; one page with no sheet, a sheet that does not open or the sheet of another machine fails it
stopping_criteria:
  - id: new
    text: It ends if the makers do not let us show their sheets.
---

# Every machine has its sheet on its page

The sheet that shows how to use a machine will be on that machine's page on the library's website, for all 31 machines. The hedge cutter's sheet now lies in a drawer at the desk, where a member at home cannot see it. How the sheets will be put on the pages is not settled yet.

## Why

A member who cannot start a machine while the desk is shut has nobody to ask. The machine then comes back without having been used, though the library had the sheet that shows how.

## Intent

Each machine's page gives a way to open the sheet for that machine. Showing a sheet waits for its maker to allow it.

Open, for the owner: if some makers allow it and others do not, does the whole plan end, or does it go on for the machines whose makers allow it?

## Who gains

- **A member at home with a machine**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Open the sheet for that machine and see how it is done.
  - **Happened:** On Sunday evening, 15 November 2026, a member could not start the hedge cutter. The desk had been shut since Saturday at four, and the machine came back on Monday with nothing cut.

## Impact

Our own reading, which nobody told us: more members finish the job for which they borrowed a machine, and fewer machines come back unused.
```

**One question for you**

If some makers say yes and others no, does the whole plan end, or does it go on for the rest? I would go on, since each sheet helps whoever borrows that machine. But your finish line is all 31, so it would then need new words from you. The question stands in the plan until you answer it.

**What to know**

- **It is only an outline for now.** Its state is `named`, like number 2. The stages and jobs are written when its turn comes, after the first two. It fits the limit of four delivery plans, and leaves room for one more.
- **Agreement:** the strategic plan is already agreed, so this one needs no separate yes. Before work starts, you will need to sign a short list of its objectives.
- **After you save it,** run `pnpm agent-tools:plans --stamp`, which replaces each `new` with an id or version. Then stage the file and run `pnpm agent-tools:plans` to check it. I have run neither.
- **Requests:** I found no register of requests in this copy. If you keep one, send me the id of this request and I will add it.
- **Not confirmed:** you told me where the hedge cutter's sheet is. I have not seen whether the other 30 machines have one, or whether all 31 have a page, because the website is not in this copy.
- **Mrs Lind** is not named in the plan, only "a member".

**The hedge cutter itself:** nothing here says whether it runs. Have it tried at the bench before it goes out again. If it is broken, the sheet would not have helped her.
