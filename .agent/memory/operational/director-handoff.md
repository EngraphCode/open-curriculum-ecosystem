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

This page says who holds the seat of a lane's Coordinator, or of the Lead, what is in flight there, and which
processes run for the seat. In older texts the holder is "the Director". How to take the seat over or hand
it over, with the readiness check, is on
[the page on the seat](../../skills/start-right/references/coordinator-seat.md). What the role is stands in
[`roles.md`](../../sub-agents/roles.md), and the work itself in the plan that the seat directs.

## Standing processes of the seat (arming commands, on any checkout)

Where one of these differs from the Coordinator's template, the template wins: a commit is a delegate's.

Every one of these dies at a compaction or a seat change; the successor arms each from here,
from the repository root, with plain calls (no command substitution at the call site — the
owner's standing word for unattended seats). The monitors run under the platform's
background-process tool; the two scheduled prompts run under the platform's scheduler (each
platform names its own). Instrument scripts that restate these as one-liners are session
conveniences, never the only home.

1. **The comms watcher, the liveness heartbeat and the peer-liveness poll**, none of them armed
   while every live seat can be messaged directly. The commands, and when each is needed, are in
   [the page on the comms watcher](../../reference/comms-watch-mechanism.md#run-the-watcher-and-the-heartbeat).
2. **The PR poll**, every two minutes over the open set — number, draft flag, `mergeStateStatus`,
   head, unresolved review threads, check rollup (the pr-lifecycle state machine's item-1
   selection) — emitting only lines that changed.
3. **The wrap cadence**: a recurring scheduled prompt at `41 1-23/2 * * *` (local time; 41 past
   odd hours) whose text names the non-terminal wrap — `date -u` first; work safety (status,
   fetch, unpushed refs, the queue); the seat's continuity sweep by pathspec, owner-authored with
   the session trailers; a retrospective paragraph in the field notes; the board recomputed
   first-hand; the processes verified by id; owner items held for the record while the owner is
   absent; then drive on.
4. **The fold wake**: a one-shot scheduled prompt at the rotation trigger the
   [`coordination-fold`](../../skills/coordination-fold/SKILL-CANONICAL.md) skill sets, whose text
   names the coordination branch and its pull request, says `date -u` first and recompute before
   acting, and runs the `coordination-fold` skill's ceremony, with plain calls, from the checkout
   that holds the branch;
   when the fold has already run earlier in the branch's landing slot, the wake only verifies
   that the fold's pull request merged and the folded branch is retired; no successor is
   expected.

## Standing lesson

- **2026-10-02, heartbeats.** A liveness signal is never paused for a peer's gate; the gate that
  fails on a peer's beat is the tooling's fault. The registry is the liveness source.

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
