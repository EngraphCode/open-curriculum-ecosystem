# .agent/plans/ — the planning estate

The repository's home for **intent and mechanism**: why each piece of work exists, how it is done and what proves it
done. A plan is a file under [`tiers/`](tiers/README.md), governed by the shapes and rule queries in
`.agent/ontologies/planning/`; `pnpm agent-tools:plans` checks it and prints what is ready. The skill
[`plan`](../skills/planning/plan/SKILL-CANONICAL.md) says how one is written. Work under a plan starts only when the line
upwards from it reaches something that has `agreed` or, through upkeep, ends at a thing in use.

**A plan outside `tiers/`, in any `.agent/plan*` folder, is superseded.** It governs no work, ratified ones included. None is written, continued or copied. An idea in one comes over as a concept, in new words, into a plan written from the need. A standing procedure is a guide under `docs/operations/`, and not a plan. The six runbooks may still be used as procedures until each is a guide.

This corpus is the work surface (owner ruling 2026-09-08, verbatim: "we have an entire, sophisticated, in-repo planning
system with multiple layers of discoverability!"): a lane pointer a seat would leave for a successor becomes a plan or a
line in one, or is not done, with the reason; and a question for the owner stands once, under what it holds up — never a
board in prose, a register file, or a queue surface such as repository issues.

## Layout

| Path | Holds |
| --- | --- |
| [`tiers/`](tiers/README.md) | The plans |
| [`impact-areas.md`](impact-areas.md) | The closed, additive registry behind `impact_areas` |
| `strategic/`, `delivery/`, `archive/` | Superseded plan files, until each is removed |
| `runbooks/` | Six procedures, usable until each is a guide under `docs/operations/` |

Plans are public-repository artefacts: **mechanism only**; anything internal stays out.

## Provenance

Four conserved planning corpora are older than `tiers/`, all evidence and
none baselines: the `*.plan.md` estate of
[ADR-216](../../docs/architecture/architectural-decisions/216-plan-node-estate.md) in this folder; the prior 2026-07-21 sketch corpus, archived with
per-artefact dispositions in
[`.agent/plans-v0-sketch-2026-07-21/`](../plans-v0-sketch-2026-07-21/DISPOSITIONS.md);
the conserved pre-reset estate, untouched in
[`.agent/plans-backlog-2026-07/`](../plans-backlog-2026-07/BACKLOG.md);
and the archive tier of the generation before it, in
`.agent/plans-old-archive/`.
