The plan goes in a new file. The path you gave is your strategic plan, which already exists, so I took "under" to mean serving it. No existing file changes.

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
    text: A member can open the sheet of every machine from that machine's page on the website.
    proofs:
      - id: new
        kind: observation
        shows: the page of each of the 31 machines, opened as a member would open it, and the right sheet opening from it
stopping_criteria:
  - id: new
    text: It ends if the makers do not let the library show their sheets.
---

# The sheet of every machine is on its page

The website will show members how to use each of the library's 31 machines: the maker's sheet for a machine will open from that machine's own page. The library needs the makers' leave to show their sheets. How the sheets will be put on the pages is not settled yet.

## Why

The sheets that show how to start and use the machines lie in a drawer at the desk. The desk is shut from Saturday at four, so a member who is stuck on a Sunday has neither the sheet nor anybody to ask. Unless that changes, machines will go on coming back unused for want of a page of instructions.

## Intent

All 31 sheets, each on the page of its own machine. The trial at the bench and the count of parts stay with the two plans before this one.

Open, for the owner: if some makers agree and others refuse, does the plan end, or does it go on with the sheets that may be shown?

## Who gains

- **A member with a borrowed machine at home**
  - **When:** They cannot get it to start, and the desk is shut.
  - **Value:** Look up how the machine is started and used, without waiting for a helper.
  - **Happened:** On Sunday evening, 15 November 2026, a member could not start a hedge cutter, and brought it back the next day with nothing cut.

## Impact

Fewer machines come back unused, and fewer jobs at home are left undone because a loan was wasted.
```

**Where it stands**
- **Named only:** it is third in line, and the second plan is itself not written out yet. Its stages, checkpoints and first work plan are written when its turn comes.
- **No new yes needed:** your strategic plan is agreed and already says that each machine "can be understood". This is the third of the four delivery plans it allows.
- **Mrs Lind:** I left her name out of the plan, and took "Monday" to be 16 November.

**One question for you**
- If some makers agree and others refuse, does the plan end, or go on with the sheets you may show? Going on would mean loosening "every machine", which only you can do. The question is in the plan until you answer it.

**When its turn comes,** I would ask the makers first, since their answer can end the plan before anything is built. The copy I have holds no website code, so I could not see whether every machine already has a page. That needs checking before the plan is written out.

**After you save it**
- I could not run the check. Run your plans command with `--stamp`, which replaces each `new` with an id and writes the version. Then stage the file and run the check before you commit.
- I found no register of requests here. If you keep one, give me the id of this request and I will add it to the plan.
