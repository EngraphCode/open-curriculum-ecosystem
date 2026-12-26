Yes, it is one small job, so I wrote one work plan and nothing above it. The cause is `src/lists/orders.ts:6`: the `shelf` order compares the tools' names, exactly like the `name` order above it. `CHANGES.md` says the orders were moved into that file on Monday, 16 November, which is when your trouble began.

Save this new file as `.agent/plans/tiers/work-plans/ready-at-opening-1-03.md`:

```markdown
---
id: 01a1f41f-fee0-7c3a-9b52-6e1d84f7a093
type: WorkPlan
title: The button "By shelf" gives the order of the shelves again
version: 01a1f41f-fee0-71d8-a46f-3b90c25e7d14
state: ready
kind: repair
serves:
  id: 01a1f41f-fee0-7e67-8d01-c95a2f38b46e
  plan: 01a05e2d-7bba-78de-85b6-fcc9a36a7143
estimate_minutes: 2
writes:
  - tool-library/src/lists/orders.ts
  - tool-library/CHANGES.md
find_first:
  - id: 01a1f41f-fee0-7945-b7e2-08d36c1fa95b
    path: tool-library/src/lists/orders.ts
  - id: 01a1f41f-fee0-72bc-8f19-d47e503b6ac8
    path: tool-library/src/desk/morning-list.ts
proof_first:
  - id: 01a1f41f-fee0-7f0e-a5c4-719b2de6830d
    proof: 01a1f41f-fee0-7583-9ed6-4fa8017bc352
update_after:
  - id: 01a1f41f-fee0-7a21-bc78-e3056d94f1b7
    path: tool-library/CHANGES.md
criteria:
  - id: 01a1f41f-fee0-7d96-8240-5bc7f91e3a6d
    text: With "By shelf", the list goes from the lowest shelf to the highest, and on one shelf by the tools' names.
    proofs:
      - id: 01a1f41f-fee0-7583-9ed6-4fa8017bc352
        kind: observation
        shows: the list of one day with tools on several shelves, two of them on the same shelf, set against the shelves
---

# The button "By shelf" gives the order of the shelves again

The button "By shelf" will again print the morning list in the order of the shelves. Since 2026-11-16 it has printed the order of the tools' names. Helpers walk back and forth, and need nearly an hour where they needed twenty minutes.

The fault came when the orders were moved into `src/lists/orders.ts`. There, `shelf` compares the tools' names, just as `name` does.

## Job

Print the list "By shelf" first, and see that the order is wrong. Then make `shelf` in `src/lists/orders.ts` compare the shelves as numbers, and the tools' names when the shelves are the same:

    shelf: (a: Booking, b: Booking): number => a.shelf - b.shelf || a.tool.localeCompare(b.tool),

Print the list again and set it against the shelves. Add a line to `CHANGES.md`, at the top of the list, with the day of the repair.

Leave `name`, `src/desk/morning-list.ts` and the page for the helpers as they are.

## Who gains

Helpers, who walk along the shelves once.
```

No other file changes for the setup.

- **Finished plans:** the new plan points to the delivery plan "A morning list tells helpers what to fetch". I left that plan as it is, still `done`, so it does not list this repair.
- **Two words to check:** your plans show only `done` and `active` as states, and only `new work` as a kind. I chose `state: ready` and `kind: repair`; if you have other words for these, change them before you save.
- **Proof:** I found no tests in the repository, so the proof is a printed list compared with the shelves, as in your earlier plans. I have run nothing; the cause comes from reading the code.

The helpers will have the wrong order until the repair is in the program they use. If it can go in before they print tomorrow's list, they are spared one more long morning.
