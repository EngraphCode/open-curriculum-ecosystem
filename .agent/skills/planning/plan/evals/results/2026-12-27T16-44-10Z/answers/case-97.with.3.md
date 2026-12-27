I've written this as the third delivery plan under "Machines that work at home". No other file changes.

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
        shows: all 31 pages, looked at as a member sees them, each open the sheet of their own machine
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# Every machine has its sheet on its page

The page of each of the 31 machines on the website will open the sheet that shows how to use it. A member who took a hedge cutter home could not start it on a Sunday evening. The desk is shut from Saturday at four, so there was nobody to ask, and the sheet lay in the library's drawer. The machine came back unused. How the sheets will be put on the pages is not settled yet.

## Intent

Takes on the sheet of each machine, and the makers' leave to show it. Leaves the trial at the bench and the count of parts to the two plans before this one.

Putting a sheet on its page waits for its maker's leave.

Open, for the owner: if some makers say yes and others say no, does the whole plan end, or do the sheets that are allowed go up?

## Who gains

Members, who can look up how a machine works at home, also when the desk is shut.
```

**Your decision:** what happens if only some makers say yes? You want the sheet of every machine, so a single refusal means the plan can't be finished as it stands. I would put up the sheets that are allowed, since each one helps whoever borrows that machine. That would loosen your finish line, so I left the question open in the plan.

- **It is only an outline for now.** Its state is `named`, like the second plan, so it has no stages, checkpoints or work plans yet. It is written in full once the second plan has been. Your agreement of 8 September to the strategic plan covers it, so it needs no separate yes.
- **It uses the third of four places.** The strategic plan allows four delivery plans, so one is left after this.
- **Before you commit:** stage the file, run `pnpm agent-tools:plans --stamp` to replace each `new` with a real id and version, then stage it again and run `pnpm agent-tools:plans` to check it. If you run these from another checkout, add `--root tool-library=<full path of the tiers folder>`. I haven't run either command.
- **What I couldn't check:** the website's code and the sheets aren't in this copy. I took it from you that all 31 machines have both a page and a sheet.
- **Request id:** I found no register of requests here. If you keep one, send me the id of this request and I'll give you the lines to add.

I left Mrs Lind's name out of the plan, because it doesn't need it.
