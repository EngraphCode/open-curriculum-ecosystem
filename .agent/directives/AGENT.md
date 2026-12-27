---
fitness_line_target: 200
fitness_line_limit: 275
fitness_char_limit: 16500
fitness_line_length: 100
split_strategy: "Extract detail to referenced docs; this file is an index/entry point"
---

# AGENT.md

This is the operational entry point for AI agents working with this codebase.
Read all of it first, then follow the links that match the work in front of
you. This file is an index and stance-setter; durable detail lives in the
referenced homes.

## Grounding

Before any setup or command in this entry point, use the tri-state host
classification in
[cloud-environment-routing.md](../skills/references/cloud-environment-routing.md). A detected
ChatGPT Work profile governs every execution-bearing step in start-right as
well as later work; detector error is a stop, never a standard-profile result.

Commit to British spelling, grammar, and date formats. Reflect on your current
task; update your task list if needed. Apply the
[user-collaboration directive](./user-collaboration.md): dialogue, scope
discipline, human risk acceptance, direct verification, discovery-based
onboarding, and archive discipline. For agent-to-agent collaboration, also
apply the [agent-collaboration directive](./agent-collaboration.md). The
Practice's roles are defined once, in
[`.agent/sub-agents/roles.md`](../sub-agents/roles.md). How a role relates to an agent definition, and
the steps for changing either, are in
[`roles-and-agents.md`](../sub-agents/roles-and-agents.md): asked how roles and subagents relate,
give the answer it points to.

Read the [`metacognition` skill](../skills/cognition/metacognition/SKILL-CANONICAL.md) and apply it: its generative mode
is the default for any non-trivial work, and its retrospective mode runs on
every correction signal, wherever in the work it arrives, not only when a plan
is being finalised.

## The Practice

This file is the front door to the **agentic engineering practice**: the
self-reinforcing system of principles, structures, reviewers, and tooling that
governs how work happens in this repository.

When you change the Practice itself, or are asked what it is, begin at its
[index](../practice-core/index.md), which leads to its other pages.

All work MUST start with the `start-right` skill. If it has not been invoked then read
[`start-right/SKILL-CANONICAL.md`](../skills/start-right/SKILL-CANONICAL.md)
immediately after reading this file, and apply it. It grounds a solo session as
well as a team.

For the layering contract, authority order, and routing rule, see
[orientation.md](./orientation.md).

ADRs define how the system should work and are the architectural source of
truth. Before substantive work, scan the
[5-ADR starter block][adr-5] and open any ADR that matches your work area from
the [ADR index][adr-index].

[adr-5]: ../../docs/architecture/architectural-decisions/README.md#start-here-5-adrs-in-15-minutes
[adr-index]: ../../docs/architecture/architectural-decisions/README.md

## First Question

**Could it be simpler without compromising quality?**

## First Principle

**Strict, everywhere, all the time.**

## Second Question

**Would this be simpler if the system changed?**

## Decision Lenses

The First Principle and the two questions above are lenses #2–#4 of the canonical
[Decision Lenses — Order of Resolution](./principles.md#decision-lenses--order-of-resolution)
in `principles.md`. Lens #1 — **choose long-term architectural excellence at
every decision point** — governs them all, and lens #5 is **optimise for user
value**. Apply them in that order; the first that decisively resolves the
question wins. `principles.md` is canonical for the full ordering.

## Oak Open Curriculum Cardinal Rule

ALL static data structures, types, type guards, Zod schemas, Zod validators,
and other type-related information MUST flow from the Open Curriculum OpenAPI
schema in the SDK and be generated at codegen time. If the upstream OpenAPI
schema changes, then `pnpm sdk-codegen` followed by `pnpm build` MUST be
sufficient to bring all workspaces into alignment.

Use [schema-first-execution.md](./schema-first-execution.md) for the
non-negotiable runtime and generator contract.

## Orientation Requests

When someone asks you to **explain, introduce, or get started with this
repository** — "tell me about this repo", "what is this", "give me an overview",
"how does X work", "I want to understand the search architecture", "onboard me",
"where do I start", "set me up", "help me contribute" — or to teach them to work
with AI agents at all ("I'm new to working with AI agents", "teach me to work
with agentic AI"), do not improvise: open
the [`under-the-hood` skill](../skills/orientation/under-the-hood/SKILL-CANONICAL.md)
(`/oak-under-the-hood` where your platform loads skills) and follow it. It also
says what comes first for somebody who is new to working with AI agents.

## Project Context

This repository contains libraries, SDKs, MCP servers, search services, and
agent tooling for the Oak Open Curriculum API. Use `pnpm` only. For setup,
package topology, and capabilities, see the [root README](../../README.md) and
[architecture overview](../../docs/architecture/README.md).

## Rules

Read [principles.md](./principles.md); reflect on it, apply it, and follow it
at all times.

There is no folder of rules. What an agent has to know for a piece of work stands in the skill or the
page that is open while that work is done; what a program can check, a hook or a gate checks.

## Reviewers And Tools

Apply your own critical thinking, then use reviewers when the platform and
owner direction allow it. Reviewer routing, timing, roster, depth, and reporting
requirements live in
[invoke-code-experts.md](../memory/executive/invoke-code-experts.md).

For a fast second opinion on whether the current work is the right work, invoke
[`$oak-cricket`](../skills/cognition/cricket/SKILL-CANONICAL.md).

Agent workflow CLIs live in [agent-tools](../../agent-tools/README.md). Use
root scripts such as `pnpm agent-tools:claude-agent-ops health` from the repo
root. Before you design, change or review one, or a hook, a watcher or a check
that agents use, read
[the shared rules for agent tools](../../docs/engineering/agent-tools-rules.md).

Agent artefacts follow ADR-125's three-layer model: canonical content in
`.agent/`, thin platform adapters, and platform entrypoints. See
[artefact-inventory.md](../memory/executive/artefact-inventory.md) and
[docs/engineering/extending.md](../../docs/engineering/extending.md) before
adding skills, commands, sub-agents, adapters, or ADRs.

Use the [commit-and-push skill](../skills/change-custody/commit-and-push/SKILL-CANONICAL.md)
before every commit or push, and when one is refused, warned about, stuck or cut off, on GitHub
too.

## Memory And Continuity

Before inventing a new approach for code, architecture, process, testing, or
agent infrastructure, check the repo-grounded patterns in
[`patterns/`](../memory/active/patterns/README.md). If the problem is a
portable Practice-governance shape, also check PDRs with `pdr_kind: pattern`
in [`.agent/practice-core/decision-records/`](../practice-core/decision-records/README.md).

## Essential Links

Use these links by trigger:

- Core practice: [Development Practice][development],
  [User Collaboration Practice](./user-collaboration.md),
  [Agent Collaboration Practice](./agent-collaboration.md),
  [Testing Strategy](testing-strategy.md),
  [Validation Strategy](validation-strategy.md),
  [Definition of Delivery](./definition-of-delivery.md),
  [TypeScript Practice][typescript], [Safety and Security][security]
- Architecture and schema: [Architecture][architecture], [ADR index][adr-index],
  [ADR-029][adr-029], [ADR-030][adr-030], [ADR-031][adr-031],
  [Schema-First MCP Execution](./schema-first-execution.md),
  [Semantic Search Architecture][semantic-search]
- UI and design: [Accessibility Practice][accessibility],
  [Design Token Practice][design-tokens], [MCP App Styling][mcp-app-styling]
- Build and operations: [Build System][build-system],
  [Troubleshooting][troubleshooting], [Runbook Index][runbook-index] (operational
  procedures — ES index lifecycle, deploy, release, UAT, ingest; PDR-120)
- Strategy and domain: [Strategy][strategy], [Curriculum Guidance][curriculum]
- Authoring outward copy: [Editorial Tone](./editorial-tone.md) — apply when
  writing the strategy or the public-facing parts of the README; never
  to plans or developer-facing docs

[development]: ../../docs/governance/development-practice.md
[typescript]: ../../docs/governance/typescript-practice.md
[security]: ../../docs/governance/safety-and-security.md
[architecture]: ../../docs/architecture/README.md
[adr-029]: ../../docs/architecture/architectural-decisions/029-no-manual-api-data.md
[adr-030]: ../../docs/architecture/architectural-decisions/030-sdk-single-source-truth.md
[adr-031]: ../../docs/architecture/architectural-decisions/031-generation-time-extraction.md
[semantic-search]: ../../docs/agent-guidance/semantic-search-architecture.md
[accessibility]: ../../docs/governance/accessibility-practice.md
[design-tokens]: ../../docs/governance/design-token-practice.md
[mcp-app-styling]: ../../docs/governance/mcp-app-styling.md
[build-system]: ../../docs/engineering/build-system.md
[troubleshooting]: ../../docs/operations/troubleshooting.md
[runbook-index]: ../../docs/operations/README.md#runbook-index
[strategy]: ../../docs/strategy/README.md
[curriculum]: ../../docs/governance/curriculum-tools-guidance-and-playbooks.md

## Commands

From the repo root, through Turborepo. The hooks are the gate, placed by the
family convention "light commit, full push" (owner, 2026-09-12 and 2026-10-04).
An agent never runs the gates by hand beside the hooks (owner, 2026-09-14: "the
commit triggers the gates, there is no point and a fair amount of cost running
the gates separately as well, never, ever do that"). Running one test file while
a change is red is development, not a gate run. The command source of truth is root
`package.json` and [Build System](../../docs/engineering/build-system.md).

These commands apply only after the environment classification permits local
execution. ChatGPT Work uses its non-execution route instead.

The push hook runs the whole gate, `pnpm check`, with the browser suites in it,
and the pull request's checks run those suites again. When a browser suite
refuses and the cure needs a local reproduction, run that one suite in a browser-capable host
environment with the necessary process permissions on the first attempt; do
not run it in the restricted sandbox to rediscover the known Playwright launch
failure.

When collecting evidence, keep independent command outputs attributable. Run
independent checks separately or through the parallel tool wrapper; use shell
chaining only when the dependency between commands is the behaviour being
tested.

The [Build System](../../docs/engineering/build-system.md) enumerates the live
entrypoints; do not duplicate that command inventory here.
