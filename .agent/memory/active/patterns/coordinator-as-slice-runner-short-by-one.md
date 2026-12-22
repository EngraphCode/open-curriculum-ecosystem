---
name: Start One More Implementer When Team Capacity Is Short by One
polarity: pattern
category: coordination
layer: general
status: provisional
discovered: 2026-05-21
proven_in: "Single instance 2026-05-21: 4-peer pool minus one closeout, leaving 3 peers against 4 file-disjoint slices. The smallest/freshest slice (Slice B, graph-stack plan, ~2 edits) was placed outside the peers' one-to-one assignment, and the other slices ran in parallel. The coordinator ran that slice itself, which roles.md §Director rules out, so no instance of an added Implementer is recorded yet."
---

> **POLARITY: PATTERN.** When the team is short by exactly one peer, the coordinator starts one more Implementer for the smallest/freshest slice rather than taking it or forcing a peer to double up.

# One More Implementer (Short by One)

When a team session has **N peers against N+1 file-disjoint
slices** — a capacity shortfall of exactly one — the coordinator
starting one more Implementer for the **smallest and freshest**
slice is preferable to forcing a peer to double up. The coordinator
never takes the slice: it does not carry out work
([`roles.md` §Director](../../../sub-agents/roles.md#director)).

## The Constraint

This pattern only applies when:

1. The shortfall is exactly **one slice** — not two, not three.
   Each further seat adds to the coordinator's routing load.
2. The available slice is **the smallest and freshest** — not a
   slice with inherited partial edits, not a slice requiring
   diff-verify, not a slice with cross-workspace cascade
   implications.
3. **Slice-completion events are event-driven** — peers signal
   completion via comms events the coordinator's all-channels
   monitor catches, not via polling the coordinator.

## Why It Works

- **Forces file-disjoint discipline to hold.** With one peer
  doubled up across two slices, file-disjoint discipline becomes
  a sequential-edit discipline — the doubled-up peer has to
  serialise. With one more Implementer, all slices remain truly
  parallel.
- **Preserves load balance.** Every Implementer has one slice; the
  coordinator has routing alone.
- **Routing load is naturally bursty.** Routing happens at
  comms-event moments (claim-open, slice-completion, blockers); a
  coordinator with no slice is free to answer each one.

## The Anti-Shape

A coordinator taking a slice, of any size, creates two failure
modes:

- The slice's complexity consumes coordinator attention at the
  exact moments routing demands it.
- The coordinator becomes a blocker for peers who need routing
  decisions while the coordinator is mid-edit.

The added Implementer gets the **smallest and freshest** slice —
fresh because there is no inherited state to hand over, small because
the slice is then quick to brief.

## How to Apply

When a team session opens N peers against N+1 slices, before
assigning slices to peers:

1. Identify the smallest and freshest slice — typically one that
   was added late, has clean grounding, and bounded edits.
2. Read the work-in-progress count
   ([`pr-lifecycle` phase 7](../../../skills/change-custody/pr-lifecycle/references/phase-7-merge-ready.md)).
3. If it is under the limit, start one more Implementer and brief it
   with that slice; assign remaining slices to peers one-to-one.
4. If it is at the limit, the slice waits for the next free slot. The
   coordinator does not take it.

## Cross-References

- [`coordinator.md`](../../../sub-agents/templates/coordinator.md)
  §How a Job Is Delegated — which role gets which job, and its brief.
- [PDR-064](../../../practice-core/decision-records/PDR-064-coordinator-handoff-two-moments.md) —
  coordinator-handoff doctrine.
