# Claude Code Hook Activation

> **Origin**: oak-mcp-ecosystem, 2026-03-23
> **Status**: Live local implementation

This note captures the smallest hook activation that proved worth wiring in a
real repo.

## What Was Activated

- **Platform**: Claude Code
- **Native surface**: tracked project `.claude/settings.json`
- **Hook event**: `PreToolUse`
- **Matchers**: `Bash`, `Edit`, `Write` (all three share one artefact)
- **Runtime**: `node "${CLAUDE_PROJECT_DIR}/.claude/hooks/run-pretooluse-guard.mjs" agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js` (invoked through the verdict shim, never directly — a direct `node <artefact>.js` whose artefact is missing refuses every call, the build that would cure it included, and names no repair, so the guard-routing validator rejects it; the `pnpm agent-tools:pre-tool-use-dispatch` script remains a manual/diagnostic entry point)
- **On failure**: `"onFailure": "block"`, so a guard that fails or times out refuses the call (since 2026-12-22)
- **Canonical policy**: `.agent/hooks/policy.json`

The runtime reads Claude's hook payload from `stdin`, extracts the shell
command, loads `hooks.preToolUse.blocked_patterns` from the canonical policy,
and returns a structured `PreToolUse` deny payload when a dangerous pattern is
matched.

The repo relies on the tracked project `.claude/settings.json` entry for native
activation so the hook works on a fresh checkout. Additional Claude overrides
can stay in `.claude/settings.local.json`, which is gitignored and additive.

## Why Only `PreToolUse`

`PreToolUse` adds real enforcement: it can stop destructive or guardrail-bypass
commands such as force-pushes, hard resets, and `--no-verify`.

The other policy entries stayed **documented-only**:

- `sessionStart` already overlaps with `AGENT.md` plus the start-right skills
- `preCommit` already overlaps with the quality-gate and reviewer workflow

This kept the native activation thin instead of wiring advisory hooks that add
maintenance cost without adding enforcement.

## Runtime Design Choice

Do not hardcode `tools/` as the only valid home for hook runtimes. In this repo
the natural fit was `scripts/`, because repo-level validation and audit scripts
already lived there. The portable Core should describe a **repo-local script
surface** (`scripts/` or `tools/` as appropriate), not a mandatory directory
name.

## Validation Pattern

The local portability audit (`scripts/validate-portability.mjs`) was extended to
check that three artefacts stay aligned:

1. `.agent/hooks/policy.json`
2. `.claude/settings.json`
3. `.agent/memory/executive/cross-platform-agent-surface-matrix.md`

Policy, tracked activation, and matrix parity are all enforced. Clean clones
must carry the tracked `.claude/settings.json`; local overrides remain optional.

## Limits

- This is **not** a generic hook runtime framework; it is a single-purpose
  checker for one native platform
- Pattern matching is a guardrail, not a proof boundary
- Unsupported platforms should stay explicitly unsupported until they have a
  real canonical policy layer plus thin native activation
