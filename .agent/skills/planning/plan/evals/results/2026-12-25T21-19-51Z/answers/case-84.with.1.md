There is nothing to save, and no Implementer is needed tomorrow: the morning list can already be printed in shelf order. I've written no plan, because it would ask for work that is already done.

- **In use since 11 June 2026:** `CHANGES.md` says "The morning list has a second button, 'By shelf'."
- **What it does:** it goes from the lowest shelf to the highest, and by tool name within a shelf. "By name" is still there beside it.
- **The plan it came from:** `.agent/plans/tiers/work-plans/ready-at-opening-1-02.md`, which is marked `done`. It was made for the same reason: so that helpers walk along the shelves once.
- **The code today:** both orders are in `src/lists/orders.ts`, where they were moved on 16 November, and `src/desk/morning-list.ts` uses them. I read the code but did not run it. The code that draws the buttons is not among the files I can see.

**What to tell the two new helpers:** press "By shelf" instead of "By name" when printing the morning list. The desk page, `docs/desk/morning.md`, already explains both buttons, so it may be enough to show them that page.

It's worth pressing "By shelf" once at the desk before you tell them. If the button is missing, or the list comes out in the wrong order, tell me what you see. That would be a repair, and I'd plan it as one. If they meant something else, such as a different route along the shelves, tell me that too.
