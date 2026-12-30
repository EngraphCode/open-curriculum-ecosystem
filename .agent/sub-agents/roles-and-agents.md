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
- **The tier.** The coordination templates but `goal-alignment-reporter` (`coordinator`, `planner`, `implementer`, `builder`,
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
| The Coordinator's handoff entry point         | `.agent/skills/start-right/references/coordinator-seat.md` | the procedure and the readiness check; it points to the seat's page |
| Who holds the seat, and its handoff state     | `.agent/memory/operational/director-handoff.md`         | operational memory, read by the next Coordinator  |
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
3. Write the brief by `roles.md` §Briefs. Name the skill that holds a rule, and write out only the
   limits of this job that no skill, template or standing instruction gives its reader: what it may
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
   - A finished agent is not woken. What is left to do is a new job, for a fresh one.
   - No two agents get work that needs the same gate, file or merge at the same moment, where one
     can go after the other.
4. Nobody says a job back. For work that writes, acts outwardly or will be relied on, a fresh `reviewer`
   checks the brief from the `goal` perspective before the agent starts, the agent finishes in one go, and
   other or further work is a new job for a fresh agent: the whole is in
   [`coordinator-job.md`](../skills/start-right/references/coordinator-job.md#the-brief), "The brief". A brief
   that nobody could check says so, and you start the reviews that the work then owes
   (`sweeps-when-unreviewed`, in `components/behaviours/`).
5. For the model to pass, and what the brief says if it proves wrong, follow `coordinator-job.md` in
   `.agent/skills/start-right/references/`, with yourself as the starter. For reading what comes back,
   and before anything is removed on an agent's word, follow `coordinator-hand-back.md` beside it.

### Start a Fleet

A fleet is several agents started for one question, by hand or by a workflow. One once ran a
long survey whose worth nobody had asked about.

1. **Say why before how,** in a few words: what will somebody be able to do afterwards that they cannot do now? Go ahead,
   change the work or leave it on that ground. Ask again at each boundary, held against the words of the first request,
   and have somebody outside the fleet read the answer. This holds for a ceremony, a queue or a mechanism as for a fleet.
   What the engineer intends is looked up in the records or asked, and never found out by a fleet: many agents guess
   alike, and their agreement decides nothing.
2. **Read three to five units yourself** before you build an instrument for all of them. If a fleet is still warranted,
   prefer a few agents with sharp questions to many with broad ones, and put cheap checks together as a list for one
   agent; the several judges that a drop for good needs stay. Name the model and the effort of each, as
   `.agent/skills/start-right/references/coordinator-several-agents.md` says.
3. **Give the program's part to a program.** Go through the design step by step: what a script can fetch, list, count,
   compare or prove, it does once, before the first agent starts, and the agents get its result. Agents get only what is
   left, on the lowest tier that can judge it. If each agent would run the same commands for each item, the design is
   not finished.
4. **Write the script, then run one agent for each phase and read what comes back.** This pilot comes before a fleet of any
   size, on any platform. If its answers would not let anybody do what step 1 says, change the design or stop.
   - Give each agent a share that it can read with care.
   - Where agents search for each item, name in the brief the search command, the most to read for each item and the
     largest result. A limit on the number of calls does not limit what a call returns.
   - Put an end in the script that stops the run by itself: the ceiling where one was set for the work, everything
     counted, or else a number of agents or a time. A ceiling is checked before each spend. The harness's own `budget`
     counts output only, and is not that ceiling.
   - **Before the run starts, look up the project's limit for asking.** Where none is written, the run is the human
     engineer's to decide, whatever its size (`roles.md` §Owner). Then ask whether the whole could come near 100 dollars,
     that limit, or a ceiling set for the work: many agents, the top model, or hours of work. If plainly not, go on, and
     write no figure. If it could, make one rough sum for that decision alone: what the pilot's agents used, over all
     their turns and from the run's record (the figure shown when an agent stops is only its last context), times the
     number of agents, with your own session. From 100 dollars a step back comes first. What reaches the project's limit
     is the human engineer's to decide before the run starts.
5. **Have the design read before the human engineer, or whoever holds the work, says go.** A fault in the design is
   repeated by every agent in the fleet.
   - **A fleet that is plainly more work than the reading of its design has three to six readers.** They are chosen by
     substance: always `assumptions-expert` and one who challenges the frame, and others as the design asks, such as for
     architecture, test method or the script's mechanics.
   - **A repeat of a form that ran without a fault, or a fleet smaller than the reading, needs none.** In doubt, it has them.
   - They start from the answer to step 1, and only then look at the instrument.
   - The readers check the plan's facts in the real environment. Whether an agent can start agents on this harness and
     version is proved by one call.
   - Cure or refute each serious finding, and show findings and cures together. The committed design is then
     the specification.
   - Where the fleet is an experiment, its design is reviewed and signed, as step 4 of the skill `experiment` says, before
     any agent runs, a pilot included.
6. **Before launch, name in each prompt the kinds of command that wait for a yes, such as recursive deletes and network
   writes, and forbid them: nobody can answer the prompt.** One such call held a run of fifteen agents at the last one.
7. **Launch in separate runs that save their output,** on a named commit, and move results by script. The record of the
   launch holds the answer to step 1, what the pilot showed, the hand sample, the tiers, and the ceiling
   where one was set.
8. **How the computer sleeps is the human engineer's to set.** On a Mac, each run of a fleet or a workflow goes under
   `caffeinate -dims`, started and stopped with that run: a computer that sleeps ends every monitor in the middle. No
   agent changes a power setting.
9. **At its ceiling, or the other end that the script sets, the run ends.** Before more is started, an added
   phase or a resumed run included, ask step 1 again of what is left, and step 4's question about limits of the whole,
   with what is already used. Never split work to stay below a limit.
10. **Report at the end** what somebody can now do that they could not do before, and what was left out.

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
