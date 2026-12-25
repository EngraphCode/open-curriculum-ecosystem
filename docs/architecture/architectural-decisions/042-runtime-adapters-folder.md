# ADR-042: Adopt `packages/runtime-adapters/` for runtime integrations

> **Superseded in part**, 25 December 2026. The folder `packages/runtime-adapters/` no
> longer holds as the home for platform code:
> [ADR-041](041-workspace-structure-option-a.md) took its place, and adapters go in
> `packages/libs/`. One part still holds: adapter implementations are kept apart from the
> core contracts.

Status: Superseded in part by [ADR-041](041-workspace-structure-option-a.md)

## Context

We need a clear, neutral name for platform-specific implementations of lib package provider contracts (logger, clock, storage, etc.). Historically these lived under `packages/providers/`.

## Decision

Adopt `packages/runtime-adapters/` as the home for runtime/platform implementations (e.g., Node, Cloudflare Workers). Update docs/plans accordingly.

## Consequences

- Improves clarity: distinguishes core contracts from adapter implementations.
- Aligns with DI/refinements and upcoming serverless support.
- No code moves required immediately; applies to new/adapted packages (e.g., Workers adapter).

## References

- Architectural Refinements Plan
- Serverless Hosting Plan
- Provider System Overview
