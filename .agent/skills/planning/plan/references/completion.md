# Plan: completion and archival

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this before claiming a plan complete, and before archiving, superseding or closing one; when a family of plans tests a boundary.

## Completion and Archival

A delivery plan completes when its acceptance criteria are proven at
their declared proof types and, where it has the section "What this change
makes untrue", that section's search, run again, finds only dated history;
a `*.plan.md` node then moves to `archive/` with its
disposition recorded (`status: archived`, or `superseded` with the named
successor), and a plan under `.agent/plans/tiers/` ends as
[How each tier ends](#how-each-tier-ends) says. Before you call it done, and
where a criterion is missed, follow
[When a criterion is missed](planning-ontology.md#when-a-criterion-is-missed).
Completion claims follow the proof contract — a landed
slice, session close, or green gate is not completion unless the
acceptance criteria for the scope are proven. Plan completion and
archival reference the consolidation workflow so learning is conserved.
Before a platform-integration or infrastructure plan closes, any reusable
architecture it settled (a boundary, a contract, a source-of-truth choice)
is mined into an ADR, and the plan cites the record: a plan is safe to
delete only when no decision lives solely in it (2026-03-08: a
platform-integration plan settled reusable architecture that reached no
ADR until a later pass). A family of plans that tests a boundary (a package
extraction, a workspace split) needs an executable losing path: a dated FAIL
that keeps the module well bounded and creates no placeholder workspace is a
successful disposition, recorded as such, never incomplete work (2026-08-12).
Archival is a multi-surface move: the markdown-links validator treats
`**/archive/**` as non-live, so every inbound link to the old path breaks
and a re-point to the archive path is refused too — sweep inbound links to
plain text naming the archived node BEFORE the archiving commit (#959,
2026-09-03), and re-true any count an index or roadmap carries about the
live set in the same edit (2026-03-08: the inventory drifted the moment a
plan moved).

## How each tier ends

Under `.agent/plans/tiers/` each tier ends in a field of its own file:

- **A work plan** gets `closed`, with `at`, read from a clock, and `as: done` or `as: abandoned`. Until
  then it has not finished, whoever has taken it.
- **A delivery plan** gets `state: done` or `state: abandoned`.
- **A strategic plan** gets `accepted: true` on each criterion that has been judged met, and
  `state: closed`, whether or not its outcome was reached.
- **An initiative** gets `state: met` or `state: retired`, by the owner's word alone.
- **A vision and a job card** have no ending. A job card is replaced by another.

**Only `done` meets an ordering edge.** Work that waits for an abandoned plan is never ready. So whoever
ends a plan as abandoned searches the other plans for edges to its `id`, and changes or takes out each.
