# Roles and Agent Definitions: The Answer and the Processes

Guidance, to become a skill when the owner judges it refined. It says where the one answer to
"how do roles relate to subagent definitions?" is, how this host realises it, and the steps for
changing either. The rules live in [`roles.md`](roles.md); this page adds only what this host
needs and does not restate them.

## The Answer

Give the paragraph under the heading of [`roles.md` §Roles and Agent Definitions](roles.md#roles-and-agent-definitions),
before its bullets, word for word. It is the one answer; change it there and nowhere else.

In this host the terms of that answer name these things:

- **An agent definition** is one template in [`templates/`](templates/), opening with its
  declaration. Its Claude and Codex adapters are generated from it, so a template whose
  declaration renders variants (the four architecture lenses, the cricket levels) is still one
  definition, with an adapter for each variant.
- **The register**, [`README.md` §Roles](README.md#roles), says which role each template holds.
  Names can differ: every domain specialist of the
  roster (`code-expert`, `security-expert` and the rest) is a Reviewer definition, as `reviewer`
  is.
- **The tier.** The coordination templates (`coordinator`, `planner`, `implementer`, `builder`,
  `reviewer`, `adjudicator`) name their role's tier as a `capability`, which
  [`capabilities.json`](capabilities.json) maps to a model per platform. The other templates name
  a platform `model` or none, which inherits the starting session's or takes the model its
  dispatching workflow passes; [`README.md` §Declarations](README.md#declarations) allows either.
  The register names the definitions that run off their role's tier, and why.
- **Components** in [`components/`](components/) are what a template uses and does not own. Some are
  copied into it: a text that binds several agents, by `pnpm portability:fix`. Others are read: a
  persona is bound when the definition is written, as one of its variants; a perspective is bound
  when a brief starts the `reviewer`.

## Where Each Thing Lives

| Thing                                    | Home                                                         | Edited by hand    |
| ---------------------------------------- | ------------------------------------------------------------ | ----------------- |
| The roles, checks, routing, briefs       | [`roles.md`](roles.md), a member of the Core package         | yes, by the Coordinator |
| This guidance                            | this page                                                    | yes               |
| Which definition holds which role        | [`README.md` §Roles](README.md#roles), the register          | yes               |
| Which reviewers exist, and when each runs | [`README.md` §Roster](README.md#roster), with the two below | yes               |
| The agent definitions                    | [`templates/`](templates/), one file each, with its declaration | yes            |
| Personas, perspectives and other parts   | [`components/`](components/), leaf files                     | yes               |
| Tier to model, per platform              | [`capabilities.json`](capabilities.json)                     | yes               |
| Retired definitions and old role prompts | [`archive/`](archive/)                                       | not maintained    |

Kept outside this folder, each because where it lives is what makes it work:

| Thing                                         | Home                                                    | Why there                                         |
| --------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------- |
| Claude and Codex adapters                     | `.claude/agents/`, `.codex/agents/`, `.codex/config.toml` | each platform loads agents from its own folder; generated, never edited |
| The reviewer catalogue, with its triggers     | `.agent/memory/executive/invoke-code-experts.md`        | executive memory, looked up when taking a governed action |
| The Coordinator's craft; handoffs; team responsibilities | `.agent/skills/start-right/references/`         | references load with the skill that uses them     |
| The declaration schema and the generator      | `agent-tools/src/subagent-declarations/`                | code, run by `portability:fix` and checked by `portability:check` |
| PDR-144, which put the roles in one file      | `.agent/practice-core/decision-records/`                | the Core's decision records stay together         |
| The Coordinator's handoff entry point         | `.agent/memory/operational/director-handoff.md`         | operational memory, read by the next Coordinator  |
| The routing of blocks and questions           | `.agent/skills/start-right/references/team-cadence.md`  | references load with the skill that uses them     |
| Which paths are Core, for the gates           | `agent-tools/src/core/practice-core-paths.ts`           | code, read by the portability gates               |
| The write-time doctrine blocks                | `.agent/hooks/policy.json`                              | read by the write hook                            |

## The Processes

Each change ends with `pnpm portability:fix`, then `pnpm portability:check` and
`pnpm --filter ./agent-tools validate-subagents` passing, the checklist of
[`README.md`](README.md#template-consistency-checklist) read through (with `pnpm docs-validators:check`
passing after a change to `roles.md`), and the reviews
`.agent/memory/executive/invoke-code-experts.md` names: `subagent-architect` for a template, and
`docs-adr-expert` with `onboarding-expert` for a change to `roles.md` or another significant
Practice change.

### Start an Agent for a Job

1. Name the job, then the role whose **For** fits it in `roles.md`. Check that its **Started by**,
   §Routing and §Terms allow it.
2. Find its definition in the register: the roster's specialist for one domain, the `reviewer` for a
   general review. A role with none starts with its brief.
3. Write the brief by `roles.md` §Briefs, with each limit in words, not a rule's name: what it may
   not touch or may only read, whose name it writes under. A limit set by the owner, the repository
   or a refusal binds it too; the limits of your own role do not. Name a change by an exact verb. An
   agent whose definition does not hold it (any but our builder, implementer, planner and runners) is
   told in its brief to change no file of the Practice's foundation, listed in
   `components/behaviours/foundational-files.md`, and to report what should change. A
   `reviewer` gets its perspective, its stance and only what the perspective's **Given** lists; this
   host has no table of review sizes.

   A subagent's cache lives a few minutes and a session's far longer, so an agent that sleeps past
   its cache pays for its whole context again. The brief therefore says how to wait:
   - An agent ends once its push has landed. GitHub's checks and the merge are its starter's, whose
     cache lives longer and whose merge command waits in the background.
   - An agent that must wait starts the job once, in the background, then waits in foreground calls
     that block on the job itself, each shorter than the cache's life (at present under 4.5
     minutes), with a limit on their number. For a longer wait it saves its state and ends.
   - A finished agent gets all its follow-ups in one message, at once. A small job later goes to a
     fresh agent with a short brief.
   - No two agents get work that needs the same gate, file or merge at the same moment, where one
     can go after the other.
4. An Implementer, a builder and any other agent that will write or act outwardly or whose report
   others rely on first says the job back and changes nothing: open its brief with that. Before you
   answer, a fresh `reviewer` from the `goal` perspective checks it, given the say-back and the
   owner's words, not your brief. A Runner says nothing back; a planner, a reviewer or an
   adjudicator only where its brief asks. Where nobody can answer, the brief says to go on without
   waiting for that answer, that this approves nothing and that every other order to stop still
   holds, and you start the reviews it then owes (`nobody-can-answer` and `sweeps-when-unreviewed`,
   in `components/behaviours/`).
5. For the model to pass, what the brief says if it proves wrong, reading what comes back, and
   removing anything on an agent's word, follow "How a Job Is Delegated" in
   `templates/coordinator.md`, with yourself as the starter.

### Start a Fleet

A fleet is several agents started for one question, by hand or by a workflow. About thirteen million tokens once went on
a survey whose worth nobody had asked about.

1. **Write why before how,** in one short block and before any spend above the trivial: what is measured, why, what
   value you expect, and the end that the human engineer wants, in one sentence. Say it again at each boundary, held
   against the words of the first request, and have somebody outside the fleet read it. This holds for a ceremony, a
   queue or a mechanism as for a fleet. What the engineer intends is looked up in the records or asked, and never
   found out by a fleet: many agents guess alike, and their agreement decides nothing.
2. **Read three to five units yourself** before you build an instrument for all of them. If a fleet is still warranted,
   prefer a few agents with sharp questions to many with broad ones, and put cheap checks together as a list for one
   agent; the several judges that a drop for good needs stay. Name the model and the effort of each, as "When You Start
   Several Agents" in `templates/coordinator.md` says.
3. **Write the script, then run one agent for each phase and measure it.** This pilot comes before a fleet of any size,
   on any platform. Multiply by the number of agents in the phase, and price what each agent reads.
   - Give input, cache writes, cache reads and output each by itself, summed over every turn, with the number of turns,
     from the run's record. The figure shown when an agent stops is only its last context.
   - A resumed run and an added phase are priced afresh, and each brief carries its own estimate.
   - Size each share in tokens (bytes divided by four), at about 8,000 each, and count each tool result once for every
     turn that follows it, since all of it is sent again.
   - Where agents search for each item, name in the brief the search command, the most to read for each item and the
     largest result, from what the pilot measured. A limit on the number of calls does not limit what a call returns.
   - Put a ceiling in the script, as a check before each spend, and name who watches the estimate. The harness's own
     `budget` counts output only, and is not that ceiling.
4. **Have the design read before the human engineer, or whoever holds the work, prices it.** A fault in the design is
   paid for by every agent in the fleet.
   - **A fleet that is estimated to cost more than the reading of its design has three to six readers,** both priced from
     the pilot. They are chosen by substance: always `assumptions-expert` and one who challenges the frame, and others as
     the design asks, such as for architecture, test method or the script's mechanics. From 100 dollars, a step back comes
     first.
   - **A repeat of a form that ran without a fault, or a fleet that costs less than the reading, needs none.**
   - They start from step 1's block, and only then look at the instrument.
   - The readers check the plan's facts in the real environment. Whether an agent can start agents on this harness and
     version is proved by one call.
   - Cure or refute each serious finding, and show findings, cures and estimate together. The committed design is then
     the specification.
   - Where the fleet is an experiment, its design is reviewed and signed, as step 4 of the skill `experiment` says, before
     any agent runs, a pilot included.
5. **Before launch, name in each prompt the kinds of command that wait for a yes, such as recursive deletes and network
   writes, and forbid them: nobody can answer the prompt.** One such call held a run of fifteen agents at the last one.
6. **Launch in separate runs that save their output,** on a named commit, and move results by script. The record of the
   launch holds the estimate, the pilot, the hand sample, the tiers and the ceiling.
7. **How the computer sleeps is the human engineer's to set.** On a Mac, each run of a fleet or a workflow goes under
   `caffeinate -dims`, started and stopped with that run: a computer that sleeps ends every monitor in the middle. No
   agent changes a power setting.
8. **At the estimate, start no further agent** until whoever priced it has decided. At the ceiling the run ends.
9. **Report at the end** tokens, calls, mean and largest, and say how much was left out.

### Add or Change a Role

1. `roles.md` is a Practice Core file, so the Coordinator edits it, or a solo session with the
   owner's permission, never a subagent: `roles.md` §Terms (Depth) keeps the Practice's
   foundational files from subagents (PDR-003). The role is written in the ontology's fields, and the change
   is the owner's to ratify (`roles.md` §Owner).
2. Add an entry to the Core `CHANGELOG.md`, which records the changes to the Core files. A change
   to what PDR-144 decides, that the roles are defined in one file, is made by amending PDR-144.
3. Update the register, then every template that instantiates the role, so none contradicts it.
   A new role needs a template only where seats in it are started as agents; otherwise its brief
   is enough. Make the same change in `.agent/ontologies/usage-events/roles.ttl`; `pnpm subagents:check`
   refuses a role that stands in one list alone. Change its word in `context.jsonld`, beside that
   file, too: `pnpm repo-validators:check` refuses a word that stands in one of the two alone.

### Add or Change an Agent Definition

1. Write or edit the template under `templates/`, opening with its declaration. The declaration
   says `node: template` and, as `role`, the role that the register gives the definition (for a
   new one, the role you will give it there in step 2), in small letters; `pnpm subagents:check` refuses a missing or a wrong one.
2. Add or correct its line in the register and in the README §Roster. For a reviewer dispatched
   by trigger (a general reviewer or domain specialist of the Roster), add its line to the
   catalogue in `.agent/memory/executive/invoke-code-experts.md`. `validate-subagents` refuses a template that
   the register, the roster or the catalogue leaves out; the definitions the catalogue does not
   dispatch by trigger are named in
   `agent-tools/src/validators/subagents/agent-definition-listings.ts`, and every other one gets
   its catalogue line.
3. Never edit an adapter: `portability:check` refuses one that has drifted from its template.
4. Bind the definition in `agent-tools/src/validators/portability/component-bindings.ts`, which says
   which definition carries which shared text. A text between marker lines is a copy: edit it in its
   component, never in the template.

### Add a Perspective

1. Write it under `components/perspectives/` in the four fields (Question, Standpoint, Given,
   Aimed at), and list it in that folder's README. Front matter at its head says
   `node: perspective`, and nothing else; `pnpm subagents:check` refuses a file without it.
2. No new definition is needed: the `reviewer` reads any perspective its brief names.

### Change Which Model a Tier Uses

1. Change the one entry in `capabilities.json`; every adapter whose template names that tier as a
   `capability` re-renders. A template that names a `model` does not move.

### Change a Role's Tier

1. The owner decides it. Change the role's **Tier** in `roles.md` as "Add or Change a Role"
   says, then the `capability` of each template that instantiates it, and the tier wherever a
   template's description or the README names it.

### Retire a Definition

1. Move the template to `archive/`, and remove its line from every place step 2 of "Add or Change
   an Agent Definition" adds one, and every other reference to it in live guidance, its name in
   `agent-tools/src/validators/portability/component-bindings.ts` among them. `portability:check` reports its adapters as stale until
   `portability:fix` is run.
