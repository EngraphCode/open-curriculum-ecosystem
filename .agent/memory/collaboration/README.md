---
fitness_line_target: 80
fitness_line_limit: 125
fitness_char_limit: 6000
fitness_line_length: 100
split_strategy: "Each pattern entry is one file; this README is the index. As the class grows, group by failure mode (gate-coupling, claim-conflict, escalation-pathway) into sub-indexes."
---

# Collaboration Patterns

Lessons-learned about **agent-to-agent collaboration patterns**, distinct
from `.agent/memory/active/patterns/` (code/architecture/process patterns).
This memory class was installed by WS2 of the
multi-agent-collaboration-protocol plan as a sibling to
the active-patterns class, with different substance (cross-agent
coordination patterns, not single-agent engineering patterns). That class
is closed to new patterns; this one is open, and a pattern that earns it
still graduates to a permanent file here.

## Lifecycle

Per [PDR-011 §The surprise-to-enforcement pipeline][pdr-011]: capture →
distil → graduate → enforce. Collaboration-pattern instances
follow the same path. Capture: napkin entry from a session that observed
the pattern. Distil: cross-session entries refined into `distilled.md`.
Graduate: a stable pattern earns a permanent file in this directory. Enforce: governance via the
[`agent-collaboration.md`](../../directives/agent-collaboration.md) directive
or rule files in `.agent/rules/`.

## Bar for graduation

A three-part bar drawn from the active-patterns barrier:

1. **Broadly applicable** across multi-agent contexts (not a one-off
   incident).
2. **Proven by an executed instance** with concrete evidence. A second
   instance is the default heuristic, not a gate: a one-instance cure
   graduates when the decision lenses give a clear answer
   ([PDR-100](../../practice-core/decision-records/PDR-100-decision-debt-as-a-first-class-pillar.md),
   the [active-patterns barrier](../active/patterns/README.md#barrier-to-entry)
   and [`one-instance-is-an-observation`](../../rules/one-instance-is-an-observation.md)).
   It states its count (`n = 1`) and its falsifier, and claims nothing about
   frequency.
3. **Stable** — survived at least one subsequent session without
   contradiction.

Practice-governance substance (review discipline, claim discipline,
sidebar protocol) is PDR-shaped, not pattern-shaped (per PDR-007).
Surface PDR candidates to the graduate step 7a scan; keep this
directory for instance-shaped collaboration patterns.

## Frontmatter schema

Each pattern file declares:

```yaml
---
pattern_name: <kebab-case>
status: graduated
graduated_at: <YYYY-MM-DD>
graduated_from: <source-surface-or-register-entry>
instances: <count>
related_directive: <path-to-agent-collaboration.md or sibling>
related_rule: <optional path to .agent/rules/ entry>
---
```

## Current entries

- [`cross-lane-commit-blocking.md`](cross-lane-commit-blocking.md) —
  ownership-preserving cures when a parallel lane blocks commit or staging:
  leave foreign repairs unstaged, or use `git apply --cached` for a surgical
  authorised hunk.
- [`draft-blind-then-compare.md`](draft-blind-then-compare.md) — two seats
  that must agree on a text or a judgement each draft blind, then compare
  (one sitting, 2026-09-21; `n = 1`, with its falsifier).
- [`standby-runway-handoff.md`](standby-runway-handoff.md) — lane rotation
  under context pressure: standby seat (watcher + registration, no claim, no
  heartbeat), predecessor drives to a clean named boundary, adoption =
  `claims adopt` + ACK as one move (four worked instances, R0 lane 2026-07).
- [`parallel-track-pre-commit-gate-coupling.md`](parallel-track-pre-commit-gate-coupling.md)
  — founding pattern (2026-04-25, graduated from the napkin's pending-
  graduations register; founding instances 2026-04-24 and 2026-04-25).

## Cross-references

- [`agent-collaboration.md`](../../directives/agent-collaboration.md) —
  agent-to-agent working model.
- [PDR-011][pdr-011] — capture→distil→graduate→enforce pipeline;
  `.agent/state/` and `.agent/memory/` as sibling classes.
- [`active/patterns/README.md`](../active/patterns/README.md) — sibling
  class for single-agent engineering patterns.

[pdr-011]: ../../practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md
