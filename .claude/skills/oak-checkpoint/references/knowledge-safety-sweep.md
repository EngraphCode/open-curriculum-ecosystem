# Knowledge safety sweep

Part of [the `checkpoint` skill](../SKILL.md). Run it alone while the seat stays live. It closes nothing: keep your claims and monitors, and send no closeout broadcast.

Enter [`metacognition`](../../../../.agent/skills/cognition/metacognition/SKILL-CANONICAL.md) first: what does only this context hold, and which "already captured" have you not checked?

1. **List what only this context holds:**
   - the owner's rulings, directions, grants and definitions given in chat;
   - reasoning of which only the conclusion landed;
   - your own errors, where only you know how they came about;
   - promises and work you took custody of;
   - uncommitted work, and what it is for;
   - what subagents produced and nothing durable holds;
   - temporary files that nothing has replaced;
   - work that is durable, but that no page a successor loads leads to.
2. **Write it in the field notes,** on the branch of the work, then commit and push (`checkpoint` step 2). With no such branch, use the coordination branch, in its worktree; if none is live, cut one by `coordination-branch-rotation`. Give each item enough to decide on, its durable home, and what will carry it there. Leave out words the owner keeps off the repository: write "the owner's local-only wording". Where another seat is live, send the list also as one broadcast, titled `KNOWLEDGE SAFETY SWEEP`, marked not a handoff, seat live.
3. **Name what is already on its way** by its file, its purpose and its pull request.
4. **Scan the scan, once.** Name what you leave out, with the reason, and what the scan cannot see. A pointer keeps nothing if following it needs this context: write that item out.
5. **Report** what was captured, where it is, and what stays only here. Carry on.

A sweep that lists items without homes has failed.
