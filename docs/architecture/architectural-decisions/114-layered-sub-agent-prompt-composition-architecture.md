# ADR-114: Layered Sub-agent Prompt Composition Architecture

**Status**: Accepted. Amended 2026-05-10 to align examples with the
`*-expert` agent naming model. Amended 2026-12-24: shared texts are copied into the templates they
bind by a program (§Amendment, 2026-12-24).
**Date**: 2026-02-21
**Related**: [ADR-060 (Agent Support Metadata System)](060-agent-support-metadata-system.md), [ADR-065 (Turbo Task Dependencies)](065-turbo-task-dependencies.md), [ADR-125 (Agent Artefact Portability)](125-agent-artefact-portability.md) — extends this model to all artefact types

## Context

Sub-agent prompts in `.cursor/agents/` grew through incremental change. Shared review logic, principles, and workflow guidance were duplicated across multiple files. This created three recurring problems:

1. **Drift risk**: equivalent instructions diverged over time.
2. **High update cost**: one policy change required editing many prompt files.
3. **Unclear dependency shape**: no explicit boundary between reusable prompt parts and final agent wrappers.

The repository needed a structure that preserves current behaviour while reducing duplication and keeping future prompt evolution simple.

## Decision

Adopt a three-layer prompt composition architecture in `.agent/sub-agents/`:

1. **Components** (`.agent/sub-agents/components/`)
   - Small, reusable prompt building blocks.
   - Must be leaf nodes: **components do not depend on other components**.

2. **Templates** (`.agent/sub-agents/templates/`)
   - Canonical, full workflow prompts assembled from components.
   - May depend on components.
   - A text that binds several agents has one source, a component, and is copied from it, word for word, into each template that it binds, between marker lines; the portability repair makes the copies, and the portability check refuses one that differs.

3. **Consumer sub-agent files** (`.cursor/agents/*.md`)
   - Thin wrappers containing agent identity, trigger metadata, and model selection.
   - Should load templates as first-class source.
   - Direct component use is allowed only when explicitly necessary.

This structure is documented in `.agent/sub-agents/README.md`.

## Dependency Rules

- `components/*` -> no local dependencies.
- `templates/*` -> may reference `components/*`, or carry a copy that the portability repair made.
- platform agent wrappers -> should reference `templates/*` (preferred).

This creates a simple, acyclic relationship tree and makes prompt reuse explicit.

## Scope of Migration

- Canonical prompt content moved into `.agent/sub-agents/templates/*`.
- Shared principles and guardrails moved to `.agent/sub-agents/components/principles/`.
- Shared architecture reviewer team guidance moved to `.agent/sub-agents/components/architecture/reviewer-team.md`.
- platform agent adapters simplified into thin wrappers that reference templates.
- Compatibility aliases removed; canonical references are:
  - `.agent/sub-agents/templates/code-expert.md`
  - `.agent/sub-agents/components/principles/reviewer-mandate.md`

## Rationale

### Why this design

- **DRY**: shared content has one source, in templates/components. Its copies in templates are made and checked by a program, and never edited by hand.
- **YAGNI**: only two foundational component types introduced (principles, architecture team) based on real duplication.
- **Operational simplicity**: most edits now happen in one template file rather than many wrappers.
- **Safety**: wrappers remain stable identity/model entry points while canonical behaviour is centralised.

### Why not alternatives

- **Directly duplicating by hand, in wrappers or templates**: rejected due to drift and maintenance overhead. The copies that the portability repair makes have neither: the repair writes them, and the check refuses one that differs.
- **Component-only system without templates**: rejected as too granular for daily editing and slower to reason about.
- **Runtime prompt assembly tooling**: rejected as unnecessary complexity for current needs. The copies are made before a commit and committed, so nothing is assembled when an agent starts.

## Consequences

### Positive

- Faster, safer updates to shared agent behaviour.
- Lower risk of prompt inconsistency.
- Clear separation between identity/dispatch (platform adapters) and canonical logic (`templates`).
- Easier onboarding for contributors editing sub-agents.

### Trade-offs

- Requires maintainers to understand one extra abstraction layer.
- Path references must remain accurate between wrappers, templates, and components.

## Guardrails

- Prefer template changes over wrapper duplication.
- Add new components only when current, concrete duplication exists.
- Keep wrappers thin and identity-focused.
- Keep component dependencies flat (leaf-only).

## Amendment, 2026-12-24

**What changed.** §Decision, "Templates", has a new sentence: a text that binds several agents is
copied from its component into each template that it binds. The dependency rules, the rationale and
the alternatives agree with it.

**What this record had turned down, and why that changed.** It had turned down copying, for drift
and upkeep. A program now makes the copies, and a check refuses one that differs, so neither
follows. An order to open a shared file was seldom carried out. On one computer, from 21 November to
23 December 2026, agents ordered to read the three shared files opened `subagent-principles.md` in
177 of 1,097 cases, `reading-discipline.md` in 184 of 1,131 and `subagent-identity.md` in 263 of
1,235. A later count, of Implementers only, found them opened more often on 24 December: 30 to 34%.
The cause is not known. These counts are of files opened, not of instructions followed.

**What went.** Those three files. What agents still need of them is in components of its own.

**On whose word.** The human engineer agreed to the deciding sentence, word for word, and to four
other lines being changed to match it, on 2026-12-24, 19:39:04 UTC.

## References

- `.agent/sub-agents/README.md`
- `.agent/sub-agents/components/principles/reviewer-mandate.md`
- `agent-tools/src/validators/portability/component-bindings.ts`
- `.agent/sub-agents/components/architecture/reviewer-team.md`
- `.agent/sub-agents/templates/`
- `.claude/agents/`, `.codex/agents/`
