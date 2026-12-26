# Rules Index

Canonical, platform-independent enumeration of the repository rules — the
discoverability surface for agents and humans, and the project-doc resolution
path for platforms (such as Codex) that do not auto-load `.agent/rules/`.

Before substantive work, read and apply every _relevant_ canonical rule below:
every `core` row (always loaded; its trigger cell is an em dash) plus every
`situational` row whose trigger matches the session's work — a situational rule
loads at its trigger's moment. A trigger is `surface:<name or glob>` (a file
surface; the rule's own frontmatter `globs` name the patterns, and the Claude
adapter scopes by them), `tool:<name>` (a tool call or command class),
`session:<shape>` (a session shape known at bootstrap) or `ceremony:<step>` (a
named workflow step), with an optional gloss after ` — `. Treat the rules as
behavioural modifiers for the session; follow any pointer a rule makes before
acting in the affected area. This file is generated from the rules' frontmatter
by `pnpm portability:fix` and recomputed by `pnpm portability:check`; never edit
it by hand.

| Rule | Classification | Trigger / Loading Signal |
| ---- | -------------- | ------------------------ |
| `.agent/rules/bot-identity-on-third-party-systems.md` | core | — |
| `.agent/rules/check-singleton-per-window.md` | situational | `tool:gate-sweep` |
| `.agent/rules/compute-dont-hope.md` | core | — |
| `.agent/rules/confident-seats-proceed-and-report.md` | core | — |
| `.agent/rules/continuity-surface-commits-as-orphans.md` | situational | `ceremony:commit` |
| `.agent/rules/coordination-branch-rotation.md` | situational | `ceremony:branch-cut — Cutting a coordination branch, or session-open on one` |
| `.agent/rules/dont-break-build-without-fix-plan.md` | core | — |
| `.agent/rules/exit-codes-in-band-never-piped.md` | core | — |
| `.agent/rules/hook-policy-substring-discipline.md` | core | — |
| `.agent/rules/lint-after-edit.md` | situational | `surface:source-authoring` |
| `.agent/rules/local-broken-code-never-leaves.md` | core | — |
| `.agent/rules/never-commit-to-main.md` | core | — |
| `.agent/rules/never-disable-checks.md` | core | — |
| `.agent/rules/never-use-git-to-remove-work.md` | core | — |
| `.agent/rules/no-parallel-long-lived-branches.md` | core | — |
| `.agent/rules/no-unbounded-host-load.md` | core | — |
| `.agent/rules/no-verify-requires-fresh-authorisation.md` | core | — |
| `.agent/rules/no-warning-toleration.md` | core | — |
| `.agent/rules/pr-comments-resolve-and-recheck.md` | situational | `ceremony:pr-lifecycle` |
| `.agent/rules/pre-merge-divergence-analysis.md` | situational | `ceremony:merge — every merge: the premise sweep at any size; the full workflow past thresholds` |
| `.agent/rules/record-generalisation-moves.md` | situational | `surface:practice-substrate ∪ ceremony:commit` |
| `.agent/rules/register-active-areas-at-session-open.md` | core | — |
| `.agent/rules/respect-active-agent-claims.md` | core | — |
| `.agent/rules/stage-by-explicit-pathspec.md` | situational | `ceremony:commit` |
| `.agent/rules/subagent-practice-core-protection.md` | situational | `surface:AGENTS.md,CLAUDE.md,.agent/practice-core/**/*,.agent/directives/**/*,.agent/rules/**/*,.agent/sub-agents/roles.md,.claude/rules/**/*` |
| `.agent/rules/validate-full-target-estate.md` | core | — |
| `.agent/rules/validators-must-recompute-not-just-record.md` | core | — |
| `.agent/rules/verify-dont-trust.md` | core | — |
| `.agent/rules/worktree-hygiene.md` | core | — |
| `.agent/rules/worktree-residency.md` | core | — |
