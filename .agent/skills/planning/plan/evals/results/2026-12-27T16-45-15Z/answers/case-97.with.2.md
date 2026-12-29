The plan is ready to save, but not at the path you gave. `strategic-plans/machines-at-home.md` already holds the agreed strategic plan, and saving there would overwrite it. The new plan serves that one, so it goes beside your other two delivery plans as number 3. No existing file changes.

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
        shows: the page of each machine the library lends, 31 in November 2026, opened as a member sees it, and from each the sheet for that same machine
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Every machine's sheet is on its page

The page of each machine on the library's website will let a member open the sheet that shows how to use that machine. The library lends 31 machines. The makers are asked first whether their sheets may be shown, and no sheet goes on the website without that permission.

## Why

A sheet in the drawer at the desk is no help to a member at home. The desk is shut from Saturday at four, so a member who is stuck at the weekend has nobody to ask either.

## Intent

Takes on the sheets of all 31 machines, and the makers' permission to show them. Leaves the trial at the bench and the count of the parts to the two plans before this one.

- Open, for the owner: if some makers agree and others refuse, does the work stop, or do the permitted sheets go up? With one sheet missing, the criterion is not met.
- Open, for whoever writes this plan in full when it is the next one: in what form is a sheet shown, and how does it get onto the page?

## Who gains

- **A member with a borrowed machine at home**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Open the sheet from the machine's page, and see how it is started.
  - **Happened:** On Sunday 15 November 2026 a member could not start a hedge cutter. They brought it back on the Monday without having cut anything, and its sheet had been in the drawer the whole time.

## Impact

Fewer machines come back unused only because the member did not know how to work them.
```

**Before you commit it:** run `pnpm agent-tools:plans --stamp`, with the roots you use for this repository. It replaces each `new` with an id and writes the version. Then run the same command without `--stamp` to check the plan. I could run neither.

**What the plan's place means**
- **It is only an outline for now.** It is `named`, like number 2, and has no stages or work plans until it is next in line. Number 1 is live and number 2 is not yet written in full, so members will wait for both. If the sheets matter more than the parts, tell me and we can swap the order.
- **No new agreement is needed.** You agreed the strategic plan on 8 September, and it already says that each machine "can be understood". This is the third of the four delivery plans it allows.

**One question for you:** if some makers agree and others refuse, do we stop, or put up the sheets we may show? You settled only what happens if they do not let us. I left this open in the plan. Putting up only some sheets would mean changing the finish line, which is every machine.

**What I could not check**
- **The website:** its code is not in this copy, so I took it from you that every machine has a page.
- **The sheets:** I know only that the hedge cutter's is in the drawer. Count the other 30 before the work starts.
- **Your earlier requests:** I found no register of them here, so the plan names none. If you keep one, give me the id for this request.

I left Mrs Lind's name out, since the plan does not need it. I took "Monday" to be 16 November, going by your clock.
