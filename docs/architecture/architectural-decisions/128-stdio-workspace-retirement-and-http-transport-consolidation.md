# ADR-128: Retire the Standalone STDIO Workspace and Consolidate MCP Server Evolution in the HTTP Workspace

## Status

Accepted (2026-03-07)

**Related**: [ADR-029 (No Manual API Data Structures)](029-no-manual-api-data.md), [ADR-030 (SDK Single Source of Truth)](030-sdk-single-source-truth.md), [ADR-031 (Generation-Time Extraction)](031-generation-time-extraction.md), [ADR-050 (MCP Tool Layering DAG)](050-mcp-tool-layering-dag.md), [ADR-112 (Per-Request MCP Transport)](112-per-request-mcp-transport.md), [ADR-123 (MCP Server Primitives Strategy)](123-mcp-server-primitives-strategy.md)

## Amendment Log

- **2026-04-12: the standalone stdio workspace was removed** (commit
  `c59af2cd7`, by the repository owner; entry added 2026-12-24, when the body was
  brought up to date). As accepted, this ADR halted development on
  `apps/oak-curriculum-mcp-stdio` and kept it as a legacy workspace until a stdio
  entry point existed in the HTTP workspace, because local MCP client
  configurations still pointed at it. The commit, which made the unused-code and
  dependency checks blocking, removed it as a deprecated workspace before that
  entry point was built. The decision stands: one canonical server workspace, and
  any future stdio support as an entry point in it.

## Context

This repository has one Oak curriculum MCP app workspace,
`apps/oak-curriculum-mcp-streamable-http`. It is the canonical product surface:

1. it owns the current MCP-standard server surface
2. it owns auth, resources, prompts, and the active deployment path
3. it is where the repo's MCP evolution happens

When this decision was made there was a second, standalone workspace for the
stdio transport, `apps/oak-curriculum-mcp-stdio`. Continued investment in it
created the wrong maintenance shape:

1. documentation had to explain two server workspaces as if both were active
2. transport-specific differences obscured which workspace was the real product
   surface
3. feature work risked being duplicated or drifting across two apps
4. future MCP improvements would have had to be implemented twice or left
   inconsistent

Stdio transport is still useful for some local MCP clients. The problem was not
stdio as a transport. The problem was treating a separate standalone stdio
workspace as a peer to the canonical HTTP server workspace.

## Decision

### 1. There is no standalone stdio workspace

`apps/oak-curriculum-mcp-stdio` is retired and removed. No separate stdio app
takes its place.

### 2. Treat `apps/oak-curriculum-mcp-streamable-http` as the canonical Oak MCP server workspace

All ongoing MCP server evolution should happen in the HTTP workspace and the SDK
layers it depends on.

That includes:

1. MCP metadata and transport-surface improvements
2. auth and deployment behaviour
3. resources, prompts, and MCP Apps integration
4. future transport generalisation work

### 3. Future stdio support will be delivered by generalising the HTTP workspace, not by maintaining a separate stdio app

The repository has no stdio entry point today. When stdio transport support is
revisited, the intended end state is:

1. the HTTP workspace provides a separate stdio entry point
2. that entry point reuses the same canonical MCP server composition
3. transport differences are handled as entry-point concerns, not as a reason
   for parallel app evolution

This is a consolidation decision, not a commitment to immediate implementation.

### 4. Documentation must describe the stdio workspace as removed

Repo documentation should be explicit that:

1. the standalone stdio workspace no longer exists
2. the long-term direction is a generalised stdio entry point in the HTTP
   workspace

## Rationale

### Why retire the standalone stdio workspace

The first question applies: could this be simpler without compromising quality?

Yes.

Maintaining two app workspaces for one logical Oak MCP server is more complex
than maintaining one canonical server workspace with multiple transport-specific
entry points.

### Why not keep both workspaces in parallel long-term

Parallel maintenance would be a compatibility-layer mindset at the workspace
level. It would:

1. duplicate effort
2. encourage drift in transport behaviour and documentation
3. obscure the canonical server surface

The repository should have one canonical Oak MCP server workspace and as many
entry points as needed, not multiple peer workspaces competing to define the
same product surface.

## Consequences

### Positive

1. architectural ownership is clearer
2. future MCP server work has one obvious home
3. documentation can guide contributors towards the maintained server surface
4. later stdio support can be implemented as transport generalisation rather
   than feature duplication

### Negative

1. the repository offers no stdio transport until the entry point is built
2. a local MCP client configuration that points at the removed workspace no
   longer works, and has to move to the HTTP server

### Neutral

1. this ADR does not commit to a specific delivery date for the future stdio
   entry point

## Implementation Notes

Future implementation work should:

1. identify the reusable server-composition seam in the HTTP workspace
2. introduce a stdio-oriented entry point there
