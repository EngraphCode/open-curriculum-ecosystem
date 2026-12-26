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
   - temporary files that nothing has replaced (below);
   - live records that git does not track: handoff records, channel files, briefs, live reports. That git does not track a file says where it lives, and never how much it matters. Sort them by whether they are the source or derived, live or past;
   - work that is durable, but that no page a successor loads leads to.
2. **Write it in the field notes,** on the branch of the work, then commit and push (`checkpoint` step 2). With no such branch, use the coordination branch, in its worktree; if none is live, cut one by `coordination-branch-rotation`. Give each item enough to decide on, its durable home, and what will carry it there. Leave out words the owner keeps off the repository: write "the owner's local-only wording". Where another seat is live, send the list also as one broadcast, titled `KNOWLEDGE SAFETY SWEEP`, marked not a handoff, seat live.
3. **Name what is already on its way** by its file, its purpose and its pull request.
4. **Scan the scan, once.** Name what you leave out, with the reason, and what the scan cannot see. A pointer keeps nothing if following it needs this context: write that item out.
5. **Report** what was captured, where it is, and what stays only here. Carry on.

A sweep that lists items without homes has failed.

## What lies in a temporary file

**A temporary file is a buffer for one use: before you end your work on it, and before anything points to it, put what matters into the repository.** The pointer breaks at the next restart, and what it pointed to is gone.

- A synthesis goes to the memory that it serves, evidence to a tracked report, what a successor needs to the thread record. "I'll move it later" is no answer.
- A follow-up named at a close goes into the plan or the thread record before the lane closes, and the message points there: messages are not tracked and rotate away.
- A sent message that named such a path while it was a buffer is not edited. A new message names the new place.

**Before you put sensitive material anywhere, search the tracked files for how it is held already.** Data of the repository never goes into a folder of one computer, and that a guard lets a path through is no reason to use it.
