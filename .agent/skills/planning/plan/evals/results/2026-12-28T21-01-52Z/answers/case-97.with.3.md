I've written this as a delivery plan that serves `machines-at-home.md`, because that strategic plan already exists and agrees that each machine "can be understood". It goes third, behind the trial and the parts. No other file changes.

**New file: `.agent/plans/tiers/delivery-plans/machines-at-home-3.md`**

```markdown
---
id: new
type: DeliveryPlan
title: Each machine's page shows its sheet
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
        shows: all 31 pages, opened as a member sees them, each lead to a sheet that opens and is the one for that machine; one page without its sheet, or with the wrong one, fails
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Each machine's page shows its sheet

The page of each of our 31 machines on the website will have the sheet that shows how to use that machine. The sheets now lie in a drawer at the desk. They are the makers' sheets, so the library needs to be allowed to show them. How a sheet gets on to its page is not chosen yet: that is decided when this plan is written in full.

## Why

Our own reading: a member who cannot start a machine at the weekend has nowhere to turn. The desk is shut from Saturday at four, and the sheet that would help is locked in with it. The machine then comes back unused, though nothing need be wrong with it.

## Intent

Takes on the sheets of the 31 machines. Leaves the trial at the bench and the parts of each machine to the two plans before this one.

Open, for the owner: if some makers say yes and others no, does the plan end, or go on with the sheets that may be shown? Going on would need a different criterion, since this one asks for all 31.

## Who gains

- **A member who has a machine at home while the desk is shut**
  - **When:** They cannot get it to start, and there is nobody to ask.
  - **Value:** Read how it is done, and start it themselves.
  - **Happened:** On Sunday 15 November 2026 a member could not start the hedge cutter, and brought it back on the Monday without having cut anything.

## Impact

Our own reading: a weekend loan is no longer lost for want of a sheet of paper, and nobody carries a heavy machine home and back for nothing.
```

**One question for you:** what happens if only some makers refuse? You settled "every machine" and "drop it if the makers do not let us", but not the case in between. It stands as an open question in the plan. It can wait until the plan is written in full, but not longer.

**What to know**
- **It is only `named`.** It has no stages, checkpoints or work plans yet, because the parts plan before it is still `named` too. It gets those when its turn comes, along with a short list of objectives for you to sign. No work starts before that.
- **It needs no separate agreement now.** Your yes of 8 September to the strategic plan covers it. This is the third of the four delivery plans that plan allows.
- **The wording of the proof is mine**, as are the reasons marked "Our own reading". Correct them if they are off.
- **I left Mrs Lind's name out**, since the plan only needs what happened.

**Not checked**
- **The plan itself:** I could not run the plans command. After saving, run `pnpm agent-tools:plans --stamp`, which replaces each `new` with an id or version. Then run `pnpm agent-tools:plans` and mend anything it reports before you commit.
- **The website:** its code is not in this copy, so I took it from you that each machine has a page. I also could not confirm that all 31 sheets are in the drawer. A quick count would tell you.
- **Your register of requests:** I found none here, so the plan names no request. If you keep one, give me the id and I'll add it.
