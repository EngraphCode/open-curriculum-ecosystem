# Start right: resuming after a compaction or a handoff

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this when resuming after a compaction or a handoff, and when opened with `continue <thread>`.

## The four first steps

Before you propose, edit or send anything:

1. Read what the human engineer wrote in the last day, in their own messages and not only in the
   summary or handover; then the plan, and the skill that governs your next act. The main page of a
   skill may be back; its other pages are not. The messages are in the platform's session logs: in
   `~/.claude/projects/<project>/`, or in `~/.codex/history.jsonl`.
2. Look in git, the pull requests and the records for whether your next step has since been done or
   answered.
3. List your running tasks before you start one, and go back to your own worktree.
4. Open the record behind each limit or wait that the summary names. It holds until the record
   shows that it has ended.

## What a summary does not carry

Regrounding has TWO legs, and the second is the one skipped. After a
compaction or a handoff, verifying mechanical state — PRs, claims, comms,
git, the board — is not being up to speed; the governing corpus (the plans
README, the strategic node, the live plans, recent closeout records) carries
the intent those states serve, and a proposal reasoned from a summary and
memory fragments re-opens decisions already made (owner, 2026-07-24, after a
"drain the plans backlog" recommendation that the corpus reset had
deliberately frozen: "I think you need to spend more time understanding the
history rather than trying to make sensible guesses about next steps").
Before any scope proposal or card, cite the governing document read THIS
session that grounds it; no citation, not ready to propose. And read
inherited letters and records critically — drift accumulates, so their
claims are checked against the artefacts, never assumed.

A command shape carried across a compaction is not the command. At a resume
after a compaction or a handoff: the rules that govern the tool boundary are
re-read before the first command (every Bash call compound against the
tool-boundary rule, found by reading an old handoff, 2026-10-02); a command's
help is read before its first attempt, since a shape carried in a summary is
not the command (a direct-message command refused twice on a shape carried in
a summary, 2026-10-03); and the context meter is read twice, a few calls
apart, before anything is priced on it (its first read after a compaction
described another moment, twice, 2026-10-02). The seat's own claims and its
comms watcher are read at the same resume: a claim on work that has since
merged is closed, and a watcher that died with the compaction is re-armed
only where the session still has a peer to hear. A skill whose text the
compaction cut is invoked again, and the references it names read, before the
first act it governs: a remembered form arrives first and is wrong (a merge-bot
verb, a decision file's checkout, a flag, 2026-12-07), and a reloaded copy can
be an earlier day's text (2026-12-07, 2026-12-08); the same miss recurred on
2026-12-04, 2026-12-05 and 2026-12-11, where this file was not read at the
resume. Prediction: the skill-use report shows no "text not read" ask after a
compaction; falsifier: one such ask in a session that resumed with this file
read.

For what ran before the gap, read [waiting-and-watching](waiting-and-watching.md), "After a compaction, a restart or a gap".

## Taking over what another began

**Keep to what the handoff wants, and work out afresh how it is done.** Before you follow a step, run the
cheapest check that could prove it wrong: a forbidden test form and a broken workflow were once carried on
from a handoff.

- **Take over as they are written** the human engineer's rulings, deliberate oddities and recorded mistakes, since
  nothing in the tree can bring them back. Work out again from the live places the state of lanes, branches and
  pull requests, before an act rests on it.
- **Go on from the handoff itself,** and never from a summary's line about it. Start from the file, and check a
  pasted opener against it.
- **Before you obey an inherited limit,** read the interest that it protects, and judge anew how urgent it is and
  whether it forbids more than that interest needs: one written in haste at a close is often too wide. A limit in the
  human engineer's own words is not narrowed by your reading, but put to them.
- **Of two messages from one author, the later and more specific holds.** Say your reading back, ask once, then act.

## Continuation Pointer Contract

When invoked as `start-right continue <thread>` or with equivalent
continuation language, treat the opener as a pointer and hypothesis, not as the
source of volatile truth.

1. Resolve the named thread through
   `.agent/memory/operational/threads/<thread-slug>.next-session.md`.
2. Read the continuation record before choosing a team route. It owns the
   current branch, controlling plan, next safe step, live acceptance bar, and
   any thread-specific team expectation.
3. Recompute current facts from live grounding surfaces before acting:
   identity preflight, active claims, shared comms, active
   plans, and git status/log.
4. Treat any team shape in the continuation record as a hint unless it is an
   owner instruction or live coordination has already assigned it. Solo work is
   valid when no team has registered and the three reads of the solo mode in `choosing-the-mode.md` show no other live seat; a team may self-organise only after live
   presence and coordination pressure are clear.
5. Keep volatile facts out of chat openers and permanent skill text. The skill
   owns routing behaviour; the continuation record owns current thread facts.
