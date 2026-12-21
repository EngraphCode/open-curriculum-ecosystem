# Extracting the lessons in local state: the framing chosen and two others

Written 2026-12-21 beside
[the design](local-state-lesson-extraction-design-2026-12-21.md), as the object of its direction
review.

## Chosen: test the earlier sweep, read what no sweep reached

The comms stream of the earlier checkout was swept by the graduation pass of 2026-12-12 and
2026-12-13. The design reads first-hand what no pass reached (state files, uncovered handoff
records, agent-written reference files, the free text of heartbeats and claims) and tests the
earlier sweep with a stratified recall sample, widening only where the sample finds a lesson.
Cost: about 1.0M tokens raw for the four work plans, most of it the free-text fleet.

## Other framing A: re-read the whole comms stream as unassessed

Take the owner's "has not been assessed yet" at its word for the whole earlier checkout, and
read all 5,312 narrative and directed events (about 1.6M tokens of body text) through a
corpus-analysis fleet (map, reduce, validate) with a first-hand writer. What it would change:
order 4 becomes the largest job, the fleet design review and the owner's pricing come before any
reading, and the 2026-12-12 pass's record is set aside. What it buys: no reliance on analyst
readings of 2026-07 to 2026-10. What it costs: several times the spend, for a stream whose last
full first-hand read (218 events, 2026-09-06) found eight lessons and whose full read of 496
(2026-09-02) found none.

## Other framing B: delete without extraction, keep a cold copy

Treat the earlier checkout as the archive ADR-199 already allows, extract nothing, and keep a
compressed copy of `.agent/state/` outside any repository for future mining. What it would
change: no schema file, no gate, no work plans beyond the copy and its checksum. What it buys:
the least spend. What it costs: the owner has said there is no advantage to moving the files,
and that the lessons are extracted; a cold copy is mined by no one and its private material
lives on.

## Why the chosen framing

It is the graduate skill's own sizing rule ("the prior pass's yield sizes the next pass's
depth") applied to the earlier sweep, and it spends where the other agent's check found
substance nobody had read: the free text of heartbeats and claims.
