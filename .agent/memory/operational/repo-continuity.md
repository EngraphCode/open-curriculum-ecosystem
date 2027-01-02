---
fitness_line_target: 400
fitness_line_limit: 525
fitness_char_limit: 35000
fitness_line_length: 115
fitness_line_length_rationale: >-
  Raised 100 → 115 (owner-authorised 2026-06-29) for this append-heavy
  narrative/continuity surface. Marginal prose-width drift on appended prose is
  chronic-cosmetic (99% of breaches were ≤120; median 104) and manual reflow is a
  transient non-cure on a file that grows by append each session; 115 clears the
  noise while still flagging genuine over-runs.
fitness_content_role: reference
overflow_disposition: 'leave-if-live; else graduate, then archive to a dated file proven byte-identical — never before full processing, never split/shard (see continuity-practice.md §Disposition of Continuity Surfaces)'
merge_class: index-narrative-tables
---

# Repo Continuity

What is live in this repository, as far as the repository alone can show; the owner's rulings still
in force; and where to look for the present. It keeps no history: what has finished goes to
[`archive/`](archive/) (`continuity-practice.md` §Disposition).

**To take a Coordinator's seat**, read
[the page on the seat](../../skills/start-right/references/coordinator-seat.md): the procedure and the
readiness check. Who holds it is on [`director-handoff.md`](director-handoff.md).

## Where the Present Is

This page is written at intervals, and the present moves faster. **Where the instructions you were
given name a project's own records, start there.** Then, or where they name none:

1. **Open pull requests**: `gh pr list --repo EngraphCode/open-curriculum-ecosystem --state open`.
2. **What landed last**: `git fetch origin`, then `git log --merges -20 origin/main`.
3. **The coordination branch**, when there is one: `git branch -r --list 'origin/coordination/*'`;
   the one an open pull request carries is live. Its records can be ahead of `main`:
   `git diff origin/main...origin/<branch> -- .agent/memory`.
4. **The claims**, for the seats on this computer only: `.agent/state/collaboration/active-claims.json`.
5. **The plans**: those under `.agent/plans/tiers/` say their own state, no command lists them while the new check is
   being built, and the skill [`plan`](../../skills/planning/plan/SKILL-CANONICAL.md) says when work under one may
   start. A `*.plan.md` node in [`.agent/plans/`](../../plans/README.md) governs work once it is `ratified`;
   a `sketch` starts nothing.

If these show no work for you, ask the owner. Nothing below names a next job.

## Current State

- **Oak's repositories are closed to work.** Since 19 December 2026, by the owner's word and until
  further notice, all work on OCE is carried out only on the Engraph fork,
  `EngraphCode/open-curriculum-ecosystem`, and never on Oak's repositories: no push, pull request,
  comment, review or merge there. Where an older record sends work to Oak's repositories, this
  governs. Reads of Oak's GitHub, and Oak's other systems, are as
  [`upstream-repository`](../../skills/inter-practice-collaboration/references/upstream-repository.md)
  says.
- **The order of feature work, in the owner's words of 2026-10-19:** "The architecture work for
  decoupling the thin Oak apps is the next feature priority, we should deal with partial plans and
  fixes and graduations before that." On 2026-12-01 he added: "The next session will look at feature
  work, I have not decided what yet". The rulings and the resume order are in the paused record of
  `oce-rearchitecting-programme`. It starts at his word.
- **The Capability Foundations are being built** in
  [`packages/foundations`](../../../packages/foundations/README.md), which states the layers and the
  rules that hold them. The owner, 2026-10-02: "the Reliable Atoms concept has been replaced by the
  Capability Foundations concept". Some plans and records still use the older name: build nothing on it.
  Two rulings of 2026-12-12 stand: "the foundations are design to be completed, they do NOT NEED a
  second use case for a split to be valid", and "disabling checks is not allowed, including by comments,
  including ts-expect-error -- this is possibly the oldest class of rule in OCE".
- **`no-throw-statement` is off where the debt lives** and an error everywhere else and in every new
  workspace. The owner, 2026-09-08: "Turn the rule off for now, we can't fix it without creating
  incredible churn, so that needs to wait until the Engraph fork is merged back into the upstream."
  That merge landed on 2026-11-18, and the migration is a lane of its own that has not started
  ([plan](../../plans-backlog-2026-07/architecture-and-infrastructure/current/no-throw-remediation.plan.md)).
- **The rules and skills design** is being carried out. Skills get evaluation suites, come under
  their size limits and lose their contradictions; a rule leaves only after the human engineer's yes
  to its list, once what it asks stands where it is needed. New guidance goes into a skill, never
  into a new rule. One question is open in its `open-items.md`: whether the nine vendor skills are
  needed.
- **No pedagogy skill is built here.** This repository holds only the EEF corpus as markdown (delivery node
  `eef-corpus-markdown-projection`).
- **The primary checkout stays on `main`**, and the coordination branch sits in a worktree (the
  owner, 2026-12-11: "The primary checkout stays on main and is kept up to date, the coordination
  branch can sit in a coordination worktree").

**Deep consolidation status**: the field notes were rotated on 2026-12-24
([the record](../active/field-notes.md)). What still waits for a home stays in them, over their limit of
300 lines, and leaves as each home lands.

## Active Threads

A **thread** is the continuity unit. Its record holds the identities and the lane state; this table is
the index. The date is when a thread was last worked, and an old one is no sign of a seat at work.

| Thread | Purpose | Record | Latest identity |
| --- | --- | --- | --- |
| `continuity-memory-and-knowledge-flow` | The memory and context substrate and how knowledge reaches its home (PDR-124, PDR-141). | [record](threads/continuity-memory-and-knowledge-flow.next-session.md) | claude-code / claude-opus-5-5 / Supernova wakes Dusk (835e41) / implementer / 2026-12-13 |
| `skills-estate-organisation` | The skills overhaul: suites, size, contradictions, a new `author-skills`, and the decision records that hang on them. In progress, by pull requests. | [record](threads/skills-estate-organisation.next-session.md) | claude-code / claude-opus-5-6 / Eclipse lifts Dawn (2a9d34) / Coordinator / 2026-12-24 |

## Paused Threads

The owner reactivates a paused thread; nobody else does. Each record keeps its identities. Several
were paused because their work is on Oak's surfaces.

| Thread | What it holds |
| --- | --- |
| [`open-pull-requests-to-zero`](threads/paused/open-pull-requests-to-zero.next-session.md) | Landing or closing every open pull request, and the analyser plan's units. The drain is complete; the steps its record still sends to Oak's repository wait for the owner's word |
| [`attendant-workflow`](threads/paused/attendant-workflow.next-session.md) | A reusable idea-to-merge process, with the owner's judgement at the few points only he can supply |
| [`oce-rearchitecting-programme`](threads/paused/oce-rearchitecting-programme.next-session.md) | The rearchitecting programme (ADR-233), and the owner's rulings and resume order for it |
| [`estate-coordination`](threads/paused/estate-coordination.next-session.md) | The Director lane's journal, board and seat chain |
| [`open-surface-zero`](threads/paused/open-surface-zero.next-session.md) | Disposing of the owner's open pull requests, oldest first (Oak's repository) |
| [`design-system-integration`](threads/paused/design-system-integration.next-session.md) | The design system as an integrated system (ADR-213) |
| [`agentic-engineering-enhancements`](threads/paused/agentic-engineering-enhancements.next-session.md) | Practice continuity and curation, many lanes; its record holds four design shapes, and whether to adopt them is decided when that work opens |
| [`oak-slack-assistants`](threads/paused/oak-slack-assistants.next-session.md) | Slack assistants over Oak's MCP servers; the plan is decision-complete |
| [`codex-dialogues`](threads/paused/codex-dialogues.next-session.md) | Codex as an invocable second opinion |
| [`agentic-mechanisms-discovery`](threads/paused/agentic-mechanisms-discovery.next-session.md) | Web-based agent discovery of Oak data and tools |
| [`eslint-no-throw-result-migration`](threads/paused/eslint-no-throw-result-migration.next-session.md) | Moving every throw to `Result` (ADR-088) |
| [`itf-knowledge-graph-spike`](threads/paused/itf-knowledge-graph-spike.next-session.md) | The Inclusive Teaching Framework as a knowledge graph; the spike is complete |
| [`eef`](threads/paused/eef.next-session.md) | The EEF graph tooling, delivered |
| [`data-sources-governance`](threads/paused/data-sources-governance.next-session.md) | A governance page for data sources; needs the owner's decision |
| [`school-data-search`](threads/paused/school-data-search.next-session.md) | The school data search service; reviewed, ready to build |
| [`semantic-search`](threads/paused/semantic-search.next-session.md) | Search data foundations, and curriculum-exploration evidence |
| [`oak-kg-ontology-planning-review`](threads/paused/oak-kg-ontology-planning-review.next-session.md) | Planning the ontology work; opened, not started |
| [`connecting-oak-resources`](threads/paused/connecting-oak-resources.next-session.md) | The resource graph, source-integration workspaces and reusable-curriculum evidence |
| [`branch-fitness-and-push-cadence`](threads/paused/branch-fitness-and-push-cadence.next-session.md) | Small pull requests and branch fitness |
| [`observability-sentry-otel`](threads/paused/observability-sentry-otel.next-session.md) | Sentry and OpenTelemetry integration |
| [`exploring-open-education-resources`](threads/paused/exploring-open-education-resources.next-session.md) | Third-party open education resources |
| [`sector-engagement`](threads/paused/sector-engagement.next-session.md) | External adoption |
| [`architectural-budget-system`](threads/paused/architectural-budget-system.next-session.md) | Budgets across scales; a report-only validator awaits the owner's ratification |
| [`cloudflare-mcp-security-and-token-economy-plans`](threads/paused/cloudflare-mcp-security-and-token-economy-plans.next-session.md) | Cloudflare MCP security and token economy |
| [`mcp-submission-drive`](threads/paused/mcp-submission-drive.next-session.md) | Oak's MCP app to public beta and its connector submission |
| [`workspace-config-isolation`](threads/paused/workspace-config-isolation.next-session.md) | The workspace-config package and its boundary rules |
| [`typescript-estate-consolidation-review`](threads/paused/typescript-estate-consolidation-review.next-session.md) | The repository architecture review |
| [`mcp-product-analytics`](threads/paused/mcp-product-analytics.next-session.md) | Product analytics for the MCP server |
| [`first-class-copilot-cli-practice`](threads/paused/first-class-copilot-cli-practice.next-session.md) | GitHub Copilot CLI as an equal host of the Practice |
| [`mcp-agent-facing-content`](threads/paused/mcp-agent-facing-content.next-session.md) | The registry of content that reaches MCP consumers |
| [`upstream-api-alignment`](threads/paused/upstream-api-alignment.next-session.md) | Keeping the SDK and server aligned to the upstream API |
| [`statusline-enhancements`](threads/paused/statusline-enhancements.next-session.md) | The Claude Code status line |
| [`agent-naming`](threads/paused/agent-naming.next-session.md) | Agent display names; the lane is complete |
| [`agent-operability`](threads/paused/agent-operability.next-session.md) | Agents working in their own worktrees |
| [`strategy-and-plan-estate-holistic-review`](threads/paused/strategy-and-plan-estate-holistic-review.next-session.md) | The rewrite of the planning estate |
| [`orientation-skills-family`](threads/paused/orientation-skills-family.next-session.md) | The orientation skill and its public pointers |
| [`main-sonar-ai-profile-to-zero`](threads/paused/main-sonar-ai-profile-to-zero.next-session.md) | The Sonar backlog on `main` |
| [`curriculum-hub-demo`](threads/paused/curriculum-hub-demo.next-session.md) | The Curriculum Hub demo, merged |

## Next Safe Steps

Fold entries of the coordination branch are written here, dated; the newest stands while a branch is
live, and the older ones go.

**Fold of `coordination/2026-12-24-97fb99`, 2026-12-25** (pull request 659). It carries 25 rows of
the review cost ledger, field notes with the skill use of the lanes of Alder spins Sapling (87ec99)
and Callisto herds Radiance (d71bb0), and one experience letter. Moved for teachers: nothing. Moved
for the Practice: the ledger, the field notes and the letters take in what those lanes and that of
Aurora spins Gloom (f39742) recorded.

**Work with a home and no seat.** None of it starts without the owner's word, and then as a plan, by
the skill `plan`. Each plan was written months ago: read it against the code first.

- Agent tooling: [agent experience](../../plans-backlog-2026-07/agent-tooling/current/agent-experience-improvement.plan.md),
  [the spawn-flow tool](../../plans-backlog-2026-07/agent-tooling/current/agent-spawn-flow-tool.plan.md),
  [the team-tooling synthesis](../../plans-backlog-2026-07/agent-tooling/current/team-tooling-session-2026-06-28.plan.md),
  [the architecture standard](../../plans-backlog-2026-07/agent-tooling/future/agent-tools-architecture-standard.plan.md).
- The MCP server: [the test harness](../../plans-backlog-2026-07/sdk-and-mcp-enhancements/current/unified-mcp-server-test-harness.plan.md),
  [observability sinks](../../plans-backlog-2026-07/observability/current/observability-sinks-decoupling.plan.md).
- Architecture: [source-integration workspaces](../../plans-backlog-2026-07/architecture-and-infrastructure/current/oak-source-integration-workspaces.plan.md).
- The Practice: [the fitness system](../../plans-backlog-2026-07/agentic-engineering-enhancements/current/fitness-system-closure-and-role-routing.findings.md),
  [the discovery hub](../../plans-backlog-2026-07/discovery/current/agent-readiness-discovery-hub.plan.md).
- Two reports that propose work, on
  [architectural fitness](../../reports/architectural-fitness-functions-concept-exploration-2026-07-15.md) and
  [mutation testing](../../reports/mutation-testing-incremental-rollout-concept-exploration-2026-07-15.md).
  Whoever would take one up asks the owner about that one, on a card.

What this page held until 2026-12-22, whole, is in `archive/repo-continuity-2026-12-22.md`. Beside the
finished efforts it keeps four things with no other home, unchecked since they were written: the
owner's roadmap of 2026-06-12, the follow-ups to the CI pull requests 229 and 239, the check of the
owner rulings in the older Director handoff blocks, and his words of 2026-09-05 on the EEF work. None of it is a present instruction.

## Repo-Wide Invariants / Non-Goals

Each invariant below has a canonical home; this section is a resume aid, not the
authority.

- No compatibility layers; replace, do not bridge.
- Distinct architectural layers live in distinct workspaces.
- TDD at all levels; tests prove product behaviour, not file presence.
- Strict validation happens only at boundaries.
- No `process.env` read/write in test files or setup files.
- `--no-verify` requires fresh per-invocation owner authorisation.
- No warning toleration.
- Owner direction beats plan.
- Curriculum data in this monorepo comes through the published Oak Open
  Curriculum HTTP API and generated SDK.
- Knowledge preservation is absolute; fitness warnings route work, not deletion.
- Shared memory/state files are always writable and commit-includable when dirty.
- No machine-local paths anywhere in the repo, ever (PII) — enforced by the
  `validate-no-machine-local-paths` repo-validator + the `machine-local-path`
  write-hook (shapes: `docs/governance/safety-and-security.md`
  §Machine-local paths).
