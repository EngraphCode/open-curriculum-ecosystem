# Roles and Agent Definitions: The Answer and the Processes

Guidance, to become a skill once it has been used and refined. It gives one answer to "how do
roles relate to subagent definitions?" and the steps for the changes made to either. The rules it
applies live in [`roles.md`](roles.md); this page says where each thing lives and what to do.

## The Answer

**A role is a contract; an agent definition is how a seat in that role is started on one
platform.** The role is defined once, in [`roles.md`](roles.md): what it is for, what it owns and
does not do, who starts it, what it checks and hands back, and the capability tier it needs. An
agent definition is a template in [`templates/`](templates/) that instantiates exactly one role
(or one variant of a role) and adds only its domain, its prompt, its tools and its tier; its
Claude and Codex adapters are generated from it. A role may have many definitions (every
specialist reviewer is a Reviewer definition) or none (a delivery lead is started by a brief). A
definition may narrow its role, never change it.

What a template reads but does not own is a component in [`components/`](components/): a persona
is bound when the definition is written (as a variant with adapters of its own), a perspective
when a brief starts the reviewer.

## Where Each Thing Lives

| Thing                             | Home                                                    | Edited by hand |
| --------------------------------- | ------------------------------------------------------- | -------------- |
| The roles, checks, routing, briefs | [`roles.md`](roles.md) (a member of the Core package)   | yes            |
| Which definition holds which role | [`README.md` §Roles](README.md#roles), the register     | yes            |
| The agent definitions             | [`templates/`](templates/), one file each, with its declaration | yes    |
| Personas, perspectives and other parts | [`components/`](components/), leaf files          | yes            |
| Tier to model, per platform       | [`capabilities.json`](capabilities.json)                | yes            |
| Claude and Codex adapters         | `.claude/agents/`, `.codex/agents/`, `.codex/config.toml` | never: generated |
| Definitions no longer live        | [`archive/`](archive/)                                  | not maintained |

## The Processes

Each change ends with `pnpm portability:fix`, then `pnpm portability:check` and
`pnpm --filter @oaknational/agent-tools validate-subagents` passing, and the checklist of
[`README.md`](README.md#template-consistency-checklist) read through.

### Start an Agent for a Job

1. Name the job, then the role whose **For** fits it in `roles.md`.
2. Find that role's definition in the register; for a specialist judgement, the roster's domain
   reviewer. A role with no definition is started as a session or subagent with its brief alone.
3. Write the brief as `roles.md` §Briefs says. For a `reviewer`, the brief names its perspective,
   its stance (verify or challenge) and gives only what the perspective's **Given** lists. The
   reviewer runs on `strong` unless the brief starts it on `frontier` (`roles.md` §Reviewer).

### Add or Change a Role

1. Edit `roles.md`, writing the role in the ontology's fields. A change to what a role is for or
   owns is a Practice decision: record it as `roles.md` and PDR-144 require, with a Core
   `CHANGELOG.md` entry.
2. Update the register, then every template that instantiates the role, so none contradicts it.

### Add or Change an Agent Definition

1. Write or edit the template under `templates/`, opening with its declaration; name its role in
   the description and its tier as a `capability`, never a model.
2. Add or correct its line in the register.
3. Never edit an adapter: `portability:check` refuses one that has drifted from its template.

### Add a Perspective

1. Write it under `components/perspectives/` in the four fields (Question, Standpoint, Given,
   Aimed at), and list it in that folder's README.
2. No new definition is needed: the `reviewer` reads any perspective its brief names.

### Change Which Model a Tier Uses

1. Change the one entry in `capabilities.json`; every adapter naming that tier re-renders.
2. A role's tier changes only in `roles.md` and the template's `capability`, by the owner's word.

### Retire a Definition

1. Move the template to `archive/`, remove its line from the register and every reference to it
   in live guidance. `portability:check` reports its adapters as stale until `portability:fix`
   is run.
