# Ephemeral-to-Permanent Homing

**Shared operational methodology.** Not a standalone workflow. Referenced by
[`session-handoff`](../../skills/checkpoint/references/session-handoff.md)
(session-scoped sweep, especially platform-specific entry points) and
[`graduate`](../../skills/knowledge/graduate/SKILL-CANONICAL.md)
(thread-scoped deep sweep across the field notes, plans, platform
memory).

This file is the canonical methodology for moving content out of ephemeral
surfaces and into permanent homes. Both the lightweight session closeout
flow and the deep convergence flow defer to this document so the homing
discipline stays single-sourced.

## Cardinal Rule: Plans, Memory, and Entry Points Are Not Documentation

Three classes of surface accumulate content that does not belong there:

1. **Plans** — execution instructions. Nothing that must be known stands
   only in a plan: extract it before marking the plan complete.
2. **Memory surfaces** (`field-notes.md`, platform-specific
   memory) — staging surfaces for capture. Settled content
   belongs in permanent docs (ADRs, governance, READMEs, TSDoc) or in
   `.agent/practice-core/` if it is portable Practice substance.
3. **Platform-specific entry points** (`CLAUDE.md`, `AGENTS.md`,
   `skills.md`, plus any analogous `.codex/AGENTS.md` or future-platform
   equivalent) — all carry a pointer
   to the canonical agent directive at `.agent/directives/AGENT.md` (or the
   host's canonical equivalent). `CLAUDE.md` and `AGENTS.md` also carry
   what every agent needs at every start.
   Step 6d of session-handoff is the single home of the list of what each
   one holds. Any other content is **drift**:
   instructions, facts, or preferences that an agent or user added directly
   to the entry point instead of routing them through the canonical
   surfaces. Drift in
   entry points is particularly insidious because platforms consume
   different entry points; a fact that lives only in `AGENTS.md` is
   invisible to Claude, and vice versa. The rule: **an entry point carries
   what step 6d lists, and points to everything else**.

## Destinations table

Match the substance shape to the home. Most session-captured drift fits one
of these:

| Substance shape                                                | Destination                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Host-repo architectural decisions                              | ADRs in `docs/architecture/architectural-decisions/`                            |
| Practice-governance decisions (review/planning/etc.)           | PDRs in `.agent/practice-core/decision-records/` (portable; travels with Core)  |
| General abstract engineering patterns (ecosystem-agnostic)     | PDR with `pdr_kind: pattern` in `.agent/practice-core/decision-records/` (per PDR-007 amendment 2026-04-29; Core `patterns/` directory retired) |
| Specific engineering lessons (ecosystem-grounded)              | The skill, role template, check or code that is open when it matters (`.agent/memory/active/patterns/` is closed to new patterns) |
| System behaviour documentation                                 | READMEs in the relevant workspace                                               |
| Technical reference (data shapes, APIs, edge cases)            | TSDoc in source files or workspace READMEs                                      |
| Operator runbooks, deployment context, on-call material        | `docs/operations/*.md` (host-local operations docs)                             |
| **Learned doctrine** awaiting its permanent home (settled; home not yet written) | `.agent/memory/operational/pending-graduations.md` (flow-control register — graduate into the PDR/ADR/skill/role template/check/code/doc, then remove the entry; never a home for future work, proposals, or questions) |
| **Strategic, genuinely-open** architectural / design question (lenses do not resolve it; not blocking) | `.agent/memory/operational/open-questions.md` (flow-control register — answered/withdrawn entries are removed, the answer lives in its home) |
| **Future work** / a build to do later (including trigger-gated "do X when Y") | a plan, by the skill `plan`, or it is not done, with the reason — NOT pending-graduations, and no list of later |
| **Operational "what next" / where-are-we** | `.agent/memory/operational/repo-continuity.md` (Next Safe Steps) or the owning thread record — NOT open-questions |
| **A decision met in the work** | made as `.agent/directives/principles.md` §Decision Lenses says and recorded as made in the owning plan or thread record; what that section reserves for the owner is asked at the moment it gates the work, and the answer is recorded in the same place |
| **Proposal / feasibility finding** (a design awaiting owner GO) | `.agent/reports/` or `.agent/research/`, which becomes a plan once the owner has agreed to it |
| **Tooling / ergonomics gap** | the frictions register (`.agent/memory/operational/frictions-register.md`)     |
| Repo-wide principles                                           | `.agent/directives/principles.md`                                               |
| What an agent does or leaves undone at one moment              | The skill, role template or check that is open at that moment, chosen by the five questions of `author-skills`, `references/where-a-requirement-goes.md` |
| Subjective experience (texture, what work was like)            | An experience file, kept where the letter is (`.agent/skills/checkpoint/references/formation-letter.md`), never in this repository |
| A lesson not yet stable enough to graduate                     | It stays in `.agent/memory/active/field-notes.md`, by `graduate` step 7b        |
| Inbound Practice exchange (incoming sender→this-repo)          | `.agent/practice-core/incoming/` (transient; integrate per PDR-007 / PDR-024 then clear) |
| Outbound Practice exchange substance (durable, by shape)       | Routes to PDRs / `.agent/reference/` / `.agent/research/` per PDR-024 amendment 2026-04-29 (Practice Context outbound surface retired) |

If a piece of drift content matches none of these shapes, first decide
whether it is useful knowledge. State and configuration are not lessons:
state goes to the state record and configuration to the file it
configures. A whole duplicate of what a home already says is stripped, and
content that is not useful is removed. Useful knowledge is never removed
for want of a home. A home that cannot be identified is a finding, and it
means one of two things: the analysis is flawed (the substance was
classified wrongly, or a row above was misread), and it is done again; or
the home is missing, and it is made. The principle is "Useful knowledge
needs a home", in
[`principles.md`](../../directives/principles.md) §First Question.

## Methodology

For each piece of drift content identified by the calling workflow:

1. **Classify** the substance shape (what is it — an architectural
   decision? a workspace fact? an operator note? a stable preference? a
   one-off observation?).
2. **Match** to a destination using the table above. If two destinations
   apply, prefer the more permanent one (ADR over README, README over
   field notes).
3. **Verify the destination is real**. Open the candidate destination
   file. Confirm the section exists and that the content is not already
   covered there (avoid duplication; a duplicate disposition is a strip,
   not a move). Where the home covers only part of the content, the home
   gains what it lacks: a home found is where the content goes, never a
   reason to drop it. Two hardening checks, both from worked losses (R0c
   register consolidation, 2026-07-08):
   - **A "duplicates merged" claim can itself perform a lossy merge.**
     Before writing "merged" / "deduplicated" / "absorbed", enumerate
     BOTH sources' content lists side-by-side and confirm the survivor
     carries every element — two "duplicates" once merged this way were
     never duplicates at all, and one side's half vanished under the
     verb. The mechanical form: grep every source section for rows
     without a home in the result.
   - **Sweep for RIVAL artefacts, not just rival rows.** Before claiming
     "here and only here", `grep -rl` the artefact's nouns across the
     estate — a consolidation once claimed a single home while two live
     sibling artefacts carried the same gate IDs with different
     meanings. Sync, supersede, or absorb-then-point; never leave a
     silent rival.
4. **Surface to the owner** if the move is non-trivial (creates a new
   ADR, restructures an existing doc, renames a rule, touches the
   trinity, etc.). Owner approval is the default; silent moves are
   reserved for pure duplicate-strip dispositions. A missing home is
   made; what is put to the owner is its form, not whether it is made.
5. **Move** — copy the content into the destination, sharpening for the
   destination's voice and scope. Then **strip** from the source surface
   so no two homes carry the same substance.
6. **Cross-link** if the destination benefits from a back-pointer (e.g. a
   workspace README pointing into the canonical observability doc).

## Special category: platform-specific entry points

When sweeping `CLAUDE.md`, `AGENTS.md`, `skills.md`, or any
analogous platform entry point:

- **Expected shape**: what step 6d of the session-handoff page lists for
  that file, the single home of the list. `CLAUDE.md` and `AGENTS.md`
  carry what every agent needs at every start, a short welcome included,
  beside the line to `.agent/directives/AGENT.md`.
- **Any other content is drift**. Apply the methodology above.
- **Do NOT delete drift content without homing it first** unless it is a
  pure duplicate of canonical content already present in `AGENT.md` or
  another permanent home. The user's standing direction is *find proper
  homes first*.
- **After homing**, take out the drift, and leave in place all that step 6d
  lists. The removal is the visible signal that the sweep happened.

## Deferral-honesty discipline

Homing routinely surfaces dispositions that the owner defers (a candidate
that is not promoted now, a note left in the field notes pending
stability). A home that has to be made is made in the same piece of work
or is a named, sequenced step. Every deferral
recorded by this methodology MUST satisfy
[PDR-026 §Deferral-honesty discipline](../../practice-core/decision-records/PDR-026-per-session-landing-commitment.md#deferral-honesty-discipline):
a named constraint (clock, cost, dependency, owner veto) or a named
priority trade-off, plus evidence, plus falsifiability. Convenience
phrasings — *"budget consumed"*, *"out of scope"*, *"for later"*,
*"next session"*, *"ran out of time"* — are not acceptable.

## Related

- [`session-handoff`](../../skills/checkpoint/references/session-handoff.md) —
  session-scoped caller; sweeps the session's drift surfaces (especially
  platform entry points).
- [`graduate`](../../skills/knowledge/graduate/SKILL-CANONICAL.md) —
  thread-scoped caller; sweeps the cross-session drift surfaces (field
  notes, completed plans, platform memory) at deep convergence
  time.
- [PDR-011 Continuity Surfaces and the Surprise Pipeline](../../practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md)
  — the `capture → distil → graduate → enforce` pipeline this homing
  methodology operationalises at the graduate edge.
- [PDR-014 Consolidation and Knowledge Flow Discipline](../../practice-core/decision-records/PDR-014-consolidation-and-knowledge-flow-discipline.md)
  — the discipline this methodology serves.
- [the page on a text that stays](../../skills/change-custody/pr-lifecycle/references/a-text-that-stays.md)
  — its counterpart for the text itself (TSDoc presence, attribution
  on adoption, misleading-docs detection).
