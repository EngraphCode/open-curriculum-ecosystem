# Commit: kinds of change, and why this skill is built as it is

Part of [the `commit` skill](../SKILL.md). Read this when the change edits a canonical skill file, has a message with `!:` or a breaking-change word, or is a generalisation move.

## Platform Adapters

This skill is **passive / always-active** — discovery, not invocation.
Adapters are generated skill-form thin pointers. PDR-051 is authoritative for
the current adapter topology; do not hand-maintain a platform inventory here.
For this owned skill the generated adapters currently live at:

- `.agents/skills/<prefix>-commit/SKILL.md` — cross-tool alias used by Codex
  and other standards-compliant `.agents/` consumers.
- `.claude/skills/<prefix>-commit/SKILL.md` — Claude Code adapter (the host's
  skill prefix).

The retired custom-command and per-platform skill directories are not valid
homes for this workflow. Regenerate adapters with `pnpm skills:generate`
(the root script — it builds first and pins the estate's required
`--prefix`) and verify with `pnpm skills:check` or
`pnpm portability:check` after canonical changes. The workspace-filtered
form now also works (its script anchors at the repo root and pins the
prefix; the 2026-07-02 wrong-cwd failure is cured at the script). Any edit to
a canonical skill needs a render, since the rendered adapters carry the
description, the path and the body: run `pnpm skills:generate` then
`pnpm skills:check` before the commit.

5. **Surface any repo-specific extra hooks** flagged by `.husky/commit-msg`. In
   this repo at the time of writing, `pnpm agent-tools:prevent-accidental-major-version`
   (`agent-tools/src/version-guard/prevent-accidental-major-version.ts`) runs
   **before** commitlint and refuses a message that holds `BREAKING CHANGE` or
   `BREAKING-CHANGE` anywhere, in any letter case, or a line that starts with a
   type, with or without a scope, and `!:` (`feat!:`, `feat(scope)!:`), whatever
   files the change touches. A `BREAKING CHANGE` footer makes a major version. By
   itself, a header with `!` before the colon makes no release. Write it without
   `!`, and describe the breaking change in the body, in words other than
   `BREAKING CHANGE`. A deliberate major version is a person's decision.

When the change is a generalisation move
([`record-generalisation-moves`](../../../../.agent/rules/record-generalisation-moves.md)),
add its `Practice-Generalisation:` trailer beside `Co-Authored-By`.

Create a well-formed commit for the current changes. This skill converts
commitlint from a post-hoc rejection surface (the `commit-msg` hook fires
*after* a full message has been drafted) into an **active, pre-draft tripwire**:
the constraints are enumerated inline before drafting, and the message is
validated by `pnpm agent-tools:check-commit-message` before `git commit` is invoked.

**Always-on** — every commit, every session, no trigger required.

**Motivating pattern**:
`passive-guidance-loses-to-artefact-gravity`
applied to commit authoring. Prior prose guidance said "lines under 99 chars"
without surfacing the preset's actual rules; every session hit rework
(subject-case violations, header-length overruns, missing footers). This skill
closes that exposure window.

## What the main page rests on

- **When to commit** (step 1). The owner, 2026-12-07: "uncommitted work is not safe. We do not
  consider work safe until it is in a draft or ready PR". In August 2026 (17, 26 and 31) they had
  asked for fewer commits, because each "takes nearly 15 minutes, if you commit every change then we
  are limiting ourselves to four or five changes per hour... a massive waste of tokens". The full
  check that took those minutes now runs at the push, so it is the pushes that are gathered.
- **The primary checkout stays on the default branch** (step 2). The owner, 2026-12-11.
- **The hook is the gate** (step 6). The owner, 2026-09-14: "the commit triggers the gates, there is
  no point and a fair amount of cost running the gates separately as well, never, ever do that".
- **One commit in each invocation** (step 6). On 2026-07-22 the first of two chained commits was
  refused for the case of its subject, and the second swept both bundles into one.
- **Read `git log -1` after an interrupt.** On 2026-09-20 a commit that an interrupt appeared to stop
  had landed.
- **Nothing that can lose work.** The owner, 2026-07-15: "no operations that might risk a loss of work".

## Why This Skill is Active, Not Passive

Commitlint's `commit-msg` hook is a tripwire, but a **post-hoc** one — it fires
*after* the full message has been drafted. Every failure becomes rework. This
skill installs a **pre-draft** tripwire: constraints are enumerated inline
*before* the agent drafts, and `pnpm agent-tools:check-commit-message` runs the same
commitlint config *before* `git commit` is invoked. The live hook is still the
ground truth — this skill does not replace it — but the rework loop is closed
at draft time rather than commit-invocation time.

## Related Surfaces

- Pattern: `.agent/memory/active/patterns/passive-guidance-loses-to-artefact-gravity.md`
  — the failure mode this skill counters.
- PDR: [`.agent/practice-core/decision-records/PDR-029-perturbation-mechanism-bundle.md`](../../../../.agent/practice-core/decision-records/PDR-029-perturbation-mechanism-bundle.md)
  — design principles (firing cadence first; two complementary layers target:
  enumerate inline at draft time + format-check at invocation time).
- PDR: [`.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md`](../../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md)
  — `capture → distil → graduate → enforce`. The diagnostic log is a
  **diagnostic substrate** the pipeline reasons over; pending PDR-011
  amendment to name diagnostic substrates as a distinct surface class.
- Diagnostics: `.agent/memory/operational/diagnostics/README.md`
  — convention for diagnostic logs when the owner explicitly enables them.
- Principles: [`.agent/directives/principles.md`](../../../../.agent/directives/principles.md)
  — the `--no-verify` fresh-authorisation invariant.
