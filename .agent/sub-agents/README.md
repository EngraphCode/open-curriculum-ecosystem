# Sub-agent Definition Architecture

> This file, and [`roles.md`](roles.md) and [`roles-and-agents.md`](roles-and-agents.md), need reviewing and updating.
> All of the agent definition files need to be converted to pure data with an enforced ontology, the same way we do for plans.

This directory holds everything about the Practice's roles and the agent definitions that
instantiate them: the roles themselves, the guidance on how the two relate, and the definitions,
in a three-layer structure that keeps prompts simple, DRY, and maintainable.

A definition is the first thing that an agent reads about the part they are taking. Write it as you
would brief a colleague on their first day: what the work is for, what to do, and each limit with its
reason, stated as firmly as it is meant. Give what experience has taught, and leave out the story of
how it was learned, which git keeps.

## Layers

The kinds of agent file, how they relate and where each is found are defined in
[`agent-files.ttl`](../ontologies/agent-files/agent-files.ttl). The layers:

1. `components/` - small, reusable prompt building blocks.
2. `templates/` - assembled workflows composed from components.
3. Consumer prompt files (for example `.claude/agents/*.md`) - thin adapters that load templates, generated for the platforms the host renders (Claude Code and Codex, as each template's declaration admits; §Declarations below). An inline-prompt template (PDR-009; its template has a `## System prompt` section) has a Claude adapter that carries that block verbatim instead; the generator copies it.

The roles these definitions instantiate are defined in [`roles.md`](roles.md), a member of the
Practice Core package kept here beside them. [`roles-and-agents.md`](roles-and-agents.md) says
where the one answer to how a role relates to an agent definition is, and the steps for changing either.

### Components Structure

Every component opens with front matter that holds `node: component` alone, or `node: perspective` in `components/perspectives/`, and an empty line after it; `pnpm subagents:check` refuses one without it, and no copy carries it. A `README.md` has none.

- `components/principles/` - shared principles and guardrails.
- `components/architecture/` - shared architecture-team guidance: the four lenses and the host's roster (`reviewer-team.md`).
- `components/personas/` - the four architecture lenses (Barney, Betty, Fred, Wilma), each a leaf component a reviewer binds.
- `components/perspectives/` - the perspectives of a review, each a leaf component the `reviewer` reads when its brief names it; its README lists them.
- `components/behaviours/` - shared execution and review behaviour guidance.
  - a text that binds several agents is copied from its component into each template that it binds, between marker lines, by `pnpm portability:fix`; `agent-tools/src/validators/portability/component-bindings.ts` says which template carries which.

## Declarations

A sub-agent is one authored file: the template, opening with a frontmatter declaration.
`pnpm portability:fix` renders its adapters; `pnpm portability:check` recomputes them and
refuses a hand edit ("drifted from the template's declaration") or a missing declaration.

Every template carries a frontmatter declaration: the one source for its adapters on every
platform. A template declares its `node`, its `role` and its `description` and, per platform (`claude`, `codex`), only what
deviates from the standard adapter body: a Claude `tools` list off the
default (`inherit` when the adapter carries none), `disallowedTools`, `permissionMode`, `color`,
`model`, `effort`, `maxTurns`, `omitClaudeMd`, `hooks`, `shellLines`; a Codex `model` or `effort`; a Codex
`description` where the template's own states what only Claude enforces (it
also heads the template's registry block); a `note` where the closing prose is not the platform's
standard one; a `pointerTail` where the pointer paragraph continues past the template path
(verbatim, as `cricket-procedure-xhigh` carries ", then execute its procedure exactly."). A
standard template declares its `node`, its `role`, its `description`, its `platforms` and, per platform, only what
deviates. `platforms` is the set of surfaces the adapters render on: an omitted `platforms`
renders on both surfaces, a standard template names `claude` and `codex`, and a variant names its
own set. A fan-out (the cricket templates, `runner`, `coordinator`, and `architecture-expert`, whose
four lenses are its variants) declares `variants`, each an adapter in
its own name, which is the template's or holds it (`runner-sonnet-low`, `lead-coordinator`), with every field, its `title`, its Codex `description` where it differs,
and every `note`, because the variants differ by design and are never flattened; a variant
renders what it declares. One variant may instead extend another of its template and say only what it
adds, so that what they share is written once: `extends` names the other, whose `capability` and
platform fields it takes, and `adds` holds `tools`, listed after the other's, Claude `hooks`, beside the
other's, and a `note`, a paragraph after the other's. It writes its own `name`, `platforms`, `description` and, if need be, `title`. The one it
extends is written out in full: there is no chain. `lead-coordinator` extends `coordinator` so.
`code-expert`'s declaration is the whole standard shape, a Claude
`color` and a Codex `description` of its own (with its two-item `platforms` list):

```yaml
---
node: template
role: reviewer
description: Gateway code review specialist for quality, correctness, and maintainability. Invoke immediately after any code is written or modified — features, bug fixes, refactors, and performance changes. Also responsible for identifying which specialist reviewers (security-expert, type-expert, test-expert, architecture reviewers) are needed.
claude:
  color: orange
codex:
  description: Gateway reviewer for non-trivial changes.
---
```

`omitClaudeMd: true` starts a Claude agent without the user's, the project's and the local
instructions and rules; managed policy still loads (Claude Code 2.1.271 or later; it does nothing for
a main session started with `--agent` or the `agent` setting). Declare it only for an agent whose
template and prompt hold every limit it needs, as the `runner` variants do. The hooks and the
permission rules of the session still bind the agent, and a subfolder's `CLAUDE.md`, and each rule
whose `paths` match, still load when the agent works with a file there.

Every pointer adapter whose agent has a shell also carries a few lines on running commands, after
its closing prose. They are written once, as `SHELL_LINES` in
`agent-tools/src/subagent-declarations/standard-adapter-body.ts`, and rendered into each adapter
because an agent always has its adapter and may not open a component its template names.
On Codex the test is the same Claude tool list, since a Codex declaration lists no tools.
An agent whose template holds its own lines on commands declares `shellLines: template`, once each
shared line is kept there or left out for a reason, as the `runner` variants do: its adapters then
carry none of the shared lines, on either platform.

A template or a variant may name a `capability` in place of a platform `model`: one of
`frontier`, `strong`, `medium` and `light`, most capable first. `program`, the tier below them in
`roles.md` §Terms, is for choosing who does a job, and never a `capability` of a definition, since no
model carries it. Each adapter's `model` field
then carries the model that `.agent/sub-agents/capabilities.json` gives that tier on its
platform. The file maps every tier on every platform and nothing else; when a platform's
model for a tier changes, that one entry changes and `pnpm portability:fix` re-renders every
adapter that names the tier. A declaration names a capability or a platform
model, never both: the schema refuses a `claude.model` or `codex.model` beside a
`capability`, naming the model. A declaration with no `capability` renders exactly as its
other fields say.

A template whose Claude adapter must not spend turns reading its template (a workflow stage
dispatched with its full task, such as the corpus-analysis stages) declares
`claude.body: system-prompt`: the Claude adapter's body is then the template's System prompt
block (the one blockquote under its `## System prompt` heading, a heading inside a code fence
not counting), verbatim, followed by a generated comment naming the template, in place of
the title and pointer. The block is carried whole or refused: a quote that a non-blank line
runs on from, or a second quote in the section, refuses the template. The block's one
home is the template; the generator copies it. Such an adapter is the template's own prompt,
not the reviewer pointer, so no default is filled: it declares its whole capability envelope,
`tools` included, and carries no `pointerTail` or `note`. `tools: none` is the zero-tool
adapter, rendered as the null-value `tools:` field (the one Claude spelling that grants no
tools; `tools: []` and an absent field grant every tool); it stands alone, carries no
`disallowedTools`, and requires the System prompt body, since a zero-tool agent cannot read
the template a pointer names. Its Codex adapter keeps the pointer, and declares
its own `description` where the template's names the Claude envelope.
A fan-out variant is never zero-tool: its body is the pointer to its shared template. The
schema refuses each broken combination by name.

Every declaration, one with variants too, also says two things of its own file, at its top level
and never in a variant: `node`, the kind of file, which for a template is `template`, and `role`, the
role that the register below gives it, in small letters, such as `reviewer`. No adapter carries them.
`pnpm subagents:check` refuses a missing or a wrong word and names the right one.

The shape is `agent-tools/src/subagent-declarations/subagent-declaration.ts`. The
declaration is written by hand at the head of the template; the adapters under
`.claude/agents/` and `.codex/agents/` (with the registry tail of
`.codex/config.toml`) are generated outputs, never hand-authored:
`pnpm portability:fix` renders them and `pnpm portability:check` recomputes them byte for
byte, refusing on a template without a declaration. A host arriving with hand-kept
adapters writes each template's declaration from what its adapters say, then lets the
generator take the surfaces over. The health probe's adapter parity reads the same
declarations, so a platform a declaration names is the one the probe expects.

## Roster

The templates under `templates/` are the one source for every adapter. The
catalogue, `.agent/memory/executive/invoke-code-experts.md`, says when each is invoked, and holds this
host's triggers and paths:

- The general reviewers, the same in every Practice instance: `accessibility-expert`,
  `architecture-expert` read through the four shared lenses (`components/personas/`),
  `assumptions-expert`, `code-expert`, `config-expert`, `design-system-expert`,
  `docs-adr-expert`, `onboarding-expert`, `prose-expert`, `react-component-expert`,
  `release-readiness-expert`, `security-expert`, `subagent-architect`, `test-expert` and
  `type-expert`.
- The conscience checks and workflow stages, the same in every instance: `cricket-judgement`
  (the `cricket-judgement-low`, `-medium` and `-high` variants), `cricket-procedure`
  (`cricket-procedure-xhigh`), and the corpus-analysis stages `corpus-mapper`,
  `corpus-reducer`, `corpus-voter` and `corpus-meta`, and the concept-extraction stages
  `concept-scanner`, `concept-reader`, `concept-judge` and `concept-comparer`
  (`agent-tools/src/concept-extraction/README.md`).
- The coordination roles, the same in every instance: `goal-alignment-reporter` (the Goal Alignment Reporter, on Claude alone, started
  afresh for each check by a hook in the Lead Coordinator's session, or its watch, and by the Lead only to try a draft of the goals: it checks once
  whether the work is aligned with the goals that the owner agreed to, gives one report as its last message and ends, and has no tool
  that edits a file, sends a message or starts an agent), `coordinator` (the Coordinator of
  `.agent/sub-agents/roles.md`, run as the main session with `claude --agent coordinator`, its Edit and
  Write tools for Practice Core files and its own checkpoint records only, and Bash only for lookups, the agent-tools CLI and the clock, limits held in prose), `lead-coordinator` from the same template (the Lead Coordinator, on Claude alone, started by a person with
  `claude --agent lead-coordinator`: the same, with the browser's tools), and the delegates it starts, each only with a brief, for one
  job, and none able to start a workflow, or any agent but a job-card runner or a Cricket suite: `implementer` (volume work, commits, pushes and pull
  requests), `planner` (a plan, committed on its branch and not pushed), `builder` (exploratory
  building), `adjudicator` (a check before reliance on claim-and-passage pairs) and `reviewer`
  (a premise review, a direction review, or a review of work, its conformance included, in either stance). Each of these definitions names a
  `capability` tier, but for `goal-alignment-reporter`, which names its model (§Roles): the adjudicator's is `frontier`, the others' `strong`, and a brief may start
  a reviewer on `frontier`. Where no coordinator runs on the computer, a session starts what it
  wants (`roles.md` §Terms, Who starts an agent); a seat holding a delegate role as a session is
  started with its brief, not from the subagent definition. On Codex, whether a subagent may start
  a runner or a Cricket suite depends on Codex's own subagent settings, which this host has not
  checked.
  On Codex the coordinator is built too, and holds every limit in prose, since Codex enforces
  none of them; there the session that starts a delegate gives it the brief, and a subagent runs in its parent session's sandbox and approval
  settings (Codex's subagents page, <https://learn.chatgpt.com/docs/agent-configuration/subagents>, read
  2026-12-19): the main session is started workspace-write for `implementer`, `planner` and
  `builder` to write.
- The critics of a plan, the same in every instance, for whoever has a plan and doubts it: `plan-challenger` (why
  should this not be done?) and `plan-completer` (what else should be here, and what belongs elsewhere?).
  Each comes from outside the work and asks the same questions every time. The prompt names what to
  read, which is the plans to judge, the plans above them, the audiences, the goals and the own words of whoever wants
  the work, and the one file for the answer. On Codex the critic hands the answer back, and whoever
  started it puts it into that file word for word.
- The job-card runner, the same in every instance: `runner` (the `runner-haiku-medium`,
  `runner-sonnet-low` and `runner-sonnet-medium` variants, on Claude alone), which any session or
  agent may start. Its whole prompt is the full path of the card, and the root of each other repository that it names. It carries out the card's steps,
  writes only what the card names, stops at the first thing that is not as the card says or that the
  card leaves open, and hands back the evidence.
- This host's own (OCE): the domain specialists `clerk-expert`, `elasticsearch-expert`,
  `mcp-expert`, `sentry-expert` and `ground-truth-designer`; the four lenses render as the
  `variants` of `architecture-expert.md`'s declaration (`architecture-expert-barney`, `-betty`,
  `-fred`, `-wilma`). Start nothing from `archive/`: `subagent-architect` does the work of
  `archive/agent-architect.md`, and `archive/role-architectural-typescript-champion.md` is a
  reviewer prompt that uses "role" in another sense than `roles.md` does.

## Roles

Each template is an agent definition, and instantiates exactly one role, `coordinator` apart, of
[`roles.md`](roles.md) (§Roles and Agent Definitions says what a template adds). This list is
this host's register of which role each instantiates:

- **Goal Alignment Reporter**: `goal-alignment-reporter`.
- **Coordinator**: `coordinator`. Its template also renders `lead-coordinator`, which is the definition of
  the role Lead Coordinator and stands in this item because the check gives a template one role.
- **Planner**: `planner`.
- **Implementer**: `implementer`, and `builder` as its builder variant.
- **Reviewer**, one judgement on its caller's work, in review or before action: `reviewer`,
  and `adjudicator` as its adjudicator variant; the critics of a plan, `plan-challenger` and
  `plan-completer`; every
  general reviewer and domain specialist of the Roster (`accessibility-expert`,
  `architecture-expert` and its four variants, `assumptions-expert`, `clerk-expert`,
  `code-expert`, `config-expert`, `design-system-expert`, `docs-adr-expert`,
  `elasticsearch-expert`, `ground-truth-designer`, `mcp-expert`, `onboarding-expert`,
  `prose-expert`, `react-component-expert`, `release-readiness-expert`, `security-expert`,
  `sentry-expert`, `subagent-architect`, `test-expert`, `type-expert`); the conscience checks
  `cricket-judgement` and `cricket-procedure`, as direction reviews; and the corpus-analysis
  judges `corpus-voter` and `corpus-meta`; and the concept-extraction stages `concept-reader`,
  `concept-judge` and `concept-comparer`.
- **Runner**, one closed card exactly: `runner`, for a job card; and the corpus-analysis stages
  `corpus-mapper` and `corpus-reducer`, and the concept-extraction stage `concept-scanner`.

Twelve definitions take their model from somewhere other than their role's tier, by design, and are
named here so that no model of theirs is read from the tier in `roles.md`:

- `goal-alignment-reporter`, whose template names the platform `model` `opus`, at the owner's word of 2026-12-30
  for this role alone. `capabilities.json` maps its role's tier, `frontier`, to the same model on Claude today, and a
  change of that map does not move this definition.
- `cricket-judgement` and `cricket-procedure`, direction reviews whose variants each name a
  platform `model`: on Claude, `cricket-judgement-low` and `-medium` on `opus`, `-high` on
  `sonnet` and `cricket-procedure-xhigh` on `haiku`; on Codex, the models the cricket skill lists.
  The spread of models and efforts is the panel's design: as effort climbs, model capability
  descends or stays the same, and the smallest model executes the compiled procedure
  (`.agent/skills/cognition/cricket/SKILL-CANONICAL.md` §Stable roles and platform panels, whose
  table is the authority for reading any recorded run). A variant's model changes with that
  table, not with the Reviewer's `strong` tier.
- `runner`, whose variants each name a platform `model` and an effort: `haiku` at medium, `sonnet` at
  low and `sonnet` at medium. `runner-sonnet-low` is the default, at the role's tier and effort; the
  other two are there for the comparison of the quality, the time and the cost of one card. The effort on `haiku` holds only where that alias means Haiku 5.5 or later.
  A variant's model changes with that comparison, not with the Runner's tier.
- The corpus-analysis stages `corpus-mapper`, `corpus-reducer`, `corpus-voter` and `corpus-meta`,
  whose templates name no model: the workflow that dispatches each stage passes its model and
  effort, the run's calibrated regime (`agent-tools/src/corpus-analysis/workflows/`: map and the
  voters on `sonnet`, reduce and meta on `opus`). Of these two Runners the mapper is on the role's
  tier, and the reducer is above it. The two Reviewers are on `strong` only where the regime says so. The regime changes at the dispatch
  site, together with the calibration it answers to.
- The concept-extraction stages `concept-scanner`, `concept-reader`, `concept-judge` and
  `concept-comparer`, whose templates name no model: whoever starts a run gives the model and the
  effort of each in the workflow's arguments.

No template here instantiates intake: a seat in that role is a session, or a subagent started with
a brief.

## Dependency Rules

- Components are leaf nodes: they MUST NOT depend on other components.
- Templates may depend on components.
- Consumer prompts should prefer templates over direct component wiring.
- If direct component usage is required, keep it explicit and minimal.

## Design Principles

- DRY: keep shared guidance in components/templates, not duplicated across agent prompts. One exception: `pnpm portability:fix` copies a text that binds several agents from its component into each template that it binds, because an agent often does not open a page its prompt names. Edit the component, never the copy.
- YAGNI: only introduce abstractions/components that solve real, current duplication.

## Template Consistency Checklist

Before finalising changes to templates or their declarations:

- [ ] Mandatory reading requirements are explicit where needed for quality and consistency.
- [ ] Each definition carries the shared texts that `agent-tools/src/validators/portability/component-bindings.ts` gives it, copied between marker lines by `pnpm portability:fix`.
- [ ] Only the definitions that `agent-tools/src/validators/portability/component-bindings.ts` gives `behaviours/read-first` order `.agent/directives/AGENT.md` and `.agent/directives/principles.md` to be read.
- [ ] Domain-specific references are explicit and all paths resolve.
- [ ] Every repo sub-agent named in active guidance is a template under `templates/` or a variant a template declares.
- [ ] Architecture persona descriptions (each binding one shared lens from `components/personas/`: a `variants` entry of `architecture-expert.md`'s declaration, or a lane template where the host binds the lens to a lane) are distinct and lens-specific.
- [ ] Standard quality roster and specialist on-demand roster are clearly separated in coordination docs.
- [ ] A coordination template (`goal-alignment-reporter`, `coordinator`, `implementer`, `planner`, `builder`, `adjudicator`, `reviewer`) declares its whole Claude envelope (`tools`, `disallowedTools`, `permissionMode`), since the defaults are a read-only reviewer's; the coordinator's `tools` list grants Edit and Write, which its prompt limits to Practice Core files and its own checkpoint records because the platform cannot, and names in Bash patterns the lookups its prompt allows (searches, read-only git and GitHub commands, the agent-tools CLI and the clock), which do not confine Bash either, and no delegate role can start a workflow (`Workflow` disallowed) or any agent but a job-card runner or a Cricket suite, a limit its prompt states because the platform cannot narrow `Agent` inside a subagent (a list of agent types in the main session's `Agent` entry binds what its delegates start too, so the coordinator's names none); the goal alignment reporter's grants no tool that edits a file, sends a message or starts an agent.
- [ ] A template whose Claude adapter must not read it declares `claude.body: system-prompt`; every other adapter loads the template first (both rendered by the generator).
- [ ] Each text is within its limit in characters: a definition 16,000, a perspective 4,000, another component 1,000. Front matter is not counted; marker lines and copied texts are.
- [ ] Each perspective under `components/perspectives/` states its Question, Standpoint, Given and Aimed at, and its README lists every one.
- [ ] Components remain leaf nodes and templates remain the composition layer.
