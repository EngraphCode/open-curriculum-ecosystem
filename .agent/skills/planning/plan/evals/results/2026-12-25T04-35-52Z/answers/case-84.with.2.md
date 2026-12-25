You don't need to save any files: the morning list can already be printed in shelf order, so there is nothing for an Implementer to build tomorrow.

**What is there now**
- The desk page, `docs/desk/morning.md`, tells helpers there are two buttons, "By name" and "By shelf", and to take the order they like.
- "By shelf" goes from the lowest shelf number to the highest, and by tool name within a shelf. "By name" is still there for those who prefer it.
- `CHANGES.md` records the "By shelf" button on 2026-06-11. Its plan, `.agent/plans/tiers/work-plans/ready-at-opening-1-02.md`, was closed as done that day.

**Does it still work?** The sorting code moved to `src/lists/orders.ts` on 16 November, the day before Tuesday's meeting. I read the code as it stands, and both orders are still correct. I couldn't run it, and the code for the buttons themselves isn't among the files here, so I haven't confirmed that "By shelf" shows on the desk screen.

**What I suggest**
1. Press "By shelf" at the desk once, and check that the shelf numbers go up the page.
2. If they do, show the two new helpers the button and `docs/desk/morning.md`. They may simply not have been told about it.

If the button is missing, or the order is wrong, tell me what you see. That would be a repair of something already in use, and I'd plan it that way. If the helpers have seen "By shelf" and it doesn't match how they walk, ask them what differs, because that would be a new request.
