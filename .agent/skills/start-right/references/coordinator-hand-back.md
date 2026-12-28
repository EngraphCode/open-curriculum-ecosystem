# Start right: a Coordinator reads what comes back

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this when you are a Coordinator: the first
part when a hand-back arrives, the second before you start a review of work, and the third before
anything is removed on an agent's word. It holds for any session that starts an agent.

## The hand-back, read against the brief

Read every return before you use any. If you are the Lead, a return is no reason to write to the owner:
`.claude/agents/lead-coordinator.md` says when you do.

- **Name first each agent that died, returned a stub or says its safety check could not run,** and rerun
  it or check its claims yourself. Message a dead agent by its id at once, to read its files again first;
  after a long pause, give a fresh one what it had read.
- **A finished agent gets all its follow-ups in one message,** soon after it ends, and a small later job
  goes to a fresh agent. Your own guess about quota is no reason to start or wake none.
- **Then read for what was not done as briefed.** A small deviation you may accept: write it in your
  checkpoint records and in the brief of the `built` or `impact` review already due, which judges it. One
  that changes an outcome, a proof or a ruling is sent back, or goes up by `roles.md` §Routing. None
  stands because it is declared.
- **Read an agent's diff, and its sources, before you rely on it.** Nothing is called done until the
  thing itself is read back. Critically assess every result of a workflow AND its cited sources
  first-hand.

## A review of work

- A review set of work, a plain fix apart, covers at least `impact`, `built` and `goal`. A `reviewer`
  gets one perspective, its stance, and only what that perspective's Given lists
  (`.agent/sub-agents/components/perspectives/`). It runs no command: name the worktree and files it
  reads, and have a delegate save the diff for it.
- A review's exit runs before the merge it guards: pass, or one mend and one re-read. Where a mend
  changes a plan's order or scope, the re-read also asks, from the owner's own words, whether the plan
  still follows their agreed order. An `implementer` carries the findings to their record.

## Before anything is removed

Before a batch of content, findings, files or branches is removed because an agent calls it covered, safe
or not needed, the agent lists what it checked, where, and what it found, and an outside reader, such as
the pull request's reviewer, gets the list and tries to refute each claim. One seat then removes, after
its own look. The owner's yes is still asked where needed. A plainly wrong review finding is closed, with
its reason.
