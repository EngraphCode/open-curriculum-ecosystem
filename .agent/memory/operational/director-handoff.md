---
fitness_line_target: 200
fitness_line_limit: 320
fitness_char_limit: 20000
fitness_line_length: 115
fitness_line_length_rationale: >-
  Raised 100 → 115 (owner-authorised 2026-06-29) for this append-heavy
  narrative/continuity surface. Marginal prose-width drift on appended prose is
  chronic-cosmetic (99% of breaches were ≤120; median 104) and manual reflow is a
  transient non-cure on a file that grows by append each session; 115 clears the
  noise while still flagging genuine over-runs.
fitness_content_role: reference
overflow_disposition: 'leave-if-live, else graduate, then archive to a dated file proven byte-identical — never before full processing (see continuity-practice.md §Disposition of Continuity Surfaces)'
merge_class: index-narrative-tables
---

# Who Holds the Coordinator's Seat

This page says who holds the seat of a lane's Coordinator, or of the Lead, what is in flight there, and what
runs for the seat. In older texts the holder is "the Director". How to take the seat over or hand
it over, with the readiness check, is on
[the page on the seat](../../skills/start-right/references/coordinator-seat.md). What the role is stands in
[`roles.md`](../../sub-agents/roles.md), and the work itself in the plan that the seat directs.

## What runs for the seat

**The comms watcher, the liveness heartbeat and the poll for silent peers,** none of them started while every
live seat can be messaged directly. The commands, and when each is needed, are in
[the page on the comms watcher](../../reference/comms-watch-mechanism.md#run-the-watcher-and-the-heartbeat).
Each dies at a compaction or a seat change, and the successor starts again what is still needed, from the
repository root, with plain calls (no command substitution at the call site: the owner's standing word for
unattended seats). A script that restates a command is a convenience of one session, never its only home.

## Who is still at work

- **The claims registry and an agent's messages count together.** Each goes stale without the other, and
  where agents message each other directly, both can be stale while one works. So neither, nor both together,
  shows that an agent has gone. Before you say so or act on it, follow
  [when another session falls silent](../../skills/start-right/references/when-a-session-falls-silent.md).
- **2026-10-02, heartbeats.** A liveness signal is never paused for a peer's gate; the gate that
  fails on a peer's beat is the tooling's fault.

## CURRENT HANDOFF STATE

This section holds no block, and an empty section does not say whether a Director is seated. Find out:

- the claims registry on your computer, for a claim with the role `director`: the command in step 3 of
  [the page on the seat](../../skills/start-right/references/coordinator-seat.md);
- the live sessions, where your platform lists them (Claude Code's `ListAgents`), and ask;
- the newest coordination branch, whose records can be ahead of `main`
  ([`repo-continuity.md`](repo-continuity.md) §Where the Present Is);
- the owner.

A registry on one computer does not show a seat on another. A Director who takes the seat, or hands
it over, writes the block here. The earlier blocks are in
`archive/director-handoff-current-handoff-state-2026-11-24.md`, and none of them describes the present.
