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
| `.agent/rules/planning-and-delivery.md` | core | — |
| `.agent/rules/rules-about-rules.md` | core | — |
| `.agent/rules/ways-of-working.md` | core | — |
