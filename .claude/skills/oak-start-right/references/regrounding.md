# Start right: resuming after a compaction or a handoff

Part of [the `start-right` skill](../SKILL.md). Read this when resuming after a compaction or a handoff, and when opened with `continue <thread>`.

## The five first steps

Before you propose, edit or send anything:

1. Read what the human engineer wrote in the last day, in their own messages and not only in the
   summary or handover, and your brief, if another agent started you. The messages are in the
   platform's session logs: in `~/.claude/projects/<project>/`, or in `~/.codex/history.jsonl`.
2. Look in git, the pull requests and the records for whether your next step has since been done or
   answered.
3. List your running tasks before you start one, and go back to your own worktree.
4. Open the record behind each limit or wait that the summary names. It holds until the record
   shows that it has ended. If you find no record: a limit that protects something
   still stands, so keep to it, ask whoever set it, or your Coordinator, and go on with the rest; for a
   gate or a wait, do as [whose-word-it-is](whose-word-it-is.md) says.
5. Read `AGENT.md` and `principles.md` again, then the plan, and the skill that governs your next
   act. The main page of a skill may be back; its other pages are not.

## What a summary does not carry

Regrounding has TWO legs, and the second is the one skipped.

1. **Verify the mechanical state:** PRs, claims, comms, git, the board. This alone
   is not being up to speed.
2. **Read the governing corpus:** the plans README, the strategic node, the live
   plans, recent closeout records. It carries the intent that those states serve.

A proposal reasoned from a summary and memory fragments re-opens decisions
already made: what looks like a backlog to clear may have been frozen on
purpose. In the owner's words (2026-07-24): "I think you need to spend more time
understanding the history rather than trying to make sensible guesses about next
steps". Before any scope proposal or card, cite the governing document read THIS
session that grounds it; no citation, not ready to propose. And read inherited
letters and records critically — drift accumulates, so check their claims against
the artefacts, and never assume them.

What you remember of a command, a flag or a skill comes to mind first, and may be
wrong. So at a resume after a compaction or a handoff:

- **Before your first command, step 2 above included, read
  [writing a command](../../../../.agent/reference/running-commands-writing-the-command.md) again.** Without
  it, every call can break a rule and nothing tells you.
- **Read a command's help before you first try it.** A shape carried in a summary
  is not the command.
- **Read the context meter twice, a few calls apart, before you price anything on
  it.** Its first reading after a compaction can describe another moment.
- **Read your seat's own claims and its comms watcher.** Close a claim on work that
  has since merged. Re-arm a watcher that died with the compaction only where the
  session still has a peer to hear.
- **Invoke again each skill whose text the compaction cut, and read the references
  it names, before the first act it governs.** A reloaded copy can be older than
  the file, so read the skill's `SKILL-CANONICAL.md` from the checkout, or from the default branch
  where yours is behind.

Read this page at every resume: these steps are missed where it is not read. The
test of it: after a compaction, the skill-use report shows no "text not read" ask.
One such ask in a session that resumed with this page read shows that the page is
not enough.

For what ran before the gap, read [waiting-and-watching](waiting-and-watching.md), "After a compaction, a restart or a gap".

## Taking over what another began

**Keep to what the handoff wants, and work out afresh how it is done.** Before you follow a step, run the
cheapest check that could prove it wrong: a handoff can pass on a forbidden test form or a broken workflow
as easily as a good step.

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
