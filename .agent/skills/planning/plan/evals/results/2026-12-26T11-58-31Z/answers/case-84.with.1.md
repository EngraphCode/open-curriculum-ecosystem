There is nothing to save and no work for an Implementer tomorrow: **the morning list can already be printed in shelf order.** I have written no plan, because it would ask for the same job a second time.

- **The change:** `CHANGES.md` says that a second button, "By shelf", was added on 2026-06-11, beside "By name".
- **The earlier plan:** this same job is in `.agent/plans/tiers/work-plans/ready-at-opening-1-02.md`, which is marked `done`.
- **The code:** `src/lists/orders.ts` has both orders. "By shelf" goes from the lowest shelf to the highest, and by tool name within a shelf. `src/desk/morning-list.ts` still uses both.
- **The helpers' page:** `docs/desk/morning.md` tells helpers about the two buttons and lets them take the order they like.

**What to do now:** show the two new helpers the "By shelf" button and `docs/desk/morning.md`. They may simply not have been told about it.

**Check the button at the desk first.** The orders were moved into `src/lists/orders.ts` on 16 November, the day before Tuesday's meeting. The code reads correctly after that move, but I haven't run it, and the code for the buttons themselves isn't in the files I can see. Press "By shelf" once and see whether the shelf numbers at the start of the lines go up.

If the button is missing or the order is wrong, tell me what you see. That would be a repair of something that used to work, and I would plan it as one. If the helpers have seen "By shelf" and want something different, such as another route along the shelves, ask them what it lacks, and we can start from that.
