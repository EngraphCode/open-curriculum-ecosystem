# Field notes: the origin tag

Part of [the `field-notes` skill](../SKILL.md). Read this when a surprise is about a file of the
executive or the operational memory.

`Source plane: <plane>` is an origin tag naming the memory plane
whose content the observation is _about_ (per the three-plane taxonomy in
[`.agent/directives/orientation.md`](../../../../.agent/directives/orientation.md)
and [PDR-030 Plane-Tag Vocabulary](../../../../.agent/practice-core/decision-records/PDR-030-plane-tag-vocabulary.md)).

- **`Source plane: executive`** — the observation is about an
  executive-memory surface (artefact inventory, reviewer catalogue, adapter
  matrix, surface matrix, stable canonical paths). Routes through the
  executive-memory feedback loop defined in
  [PDR-028](../../../../.agent/practice-core/decision-records/PDR-028-executive-memory-feedback-loop.md).
  Required whenever session evidence contradicts, or finds a gap in, a file in
  `.agent/memory/executive/`: without the tag, `graduate` step 5 treats the note
  as ordinary learning.
- **`Source plane: operational`** — the observation is about continuity
  state (thread next-session records, the repo-continuity
  contract). Routes through the session handoff's refresh of the affected
  surface (`checkpoint`).
- **`Source plane: active`** — default when the observation is about
  knowledge-loop content (other field notes, patterns). Can be
  omitted as the field notes are themselves an active-plane surface.

The origin tag is consumed by `graduate` step 5 cross-plane
scan; it does not mutate anything at capture time. Omit the field when the
observation is purely active-plane.
