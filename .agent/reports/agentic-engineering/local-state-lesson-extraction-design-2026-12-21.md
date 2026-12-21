# Extracting the lessons in two checkouts' local state: method, measurements and decision

Status: written 2026-12-21 on a branch cut from `origin/main` at `7f72ff5db` (2026-12-21T11:56:19Z),
and brought to the measurements and reads of the same day. §1 to §8 record the extraction: its purpose, its
bar, the tooling, the method, the measured yields, the decision, the cost and what remains. §9 is
the design of the session-state records, which the delivery node `session-state-records-text-free`
(N7) carries out.

## 1. Purpose

The earlier checkout of OCE on the owner's laptop is to be deleted once its git-ignored state has
given up its lessons and no work of it is left below a draft pull request. The seat checkout holds
a smaller amount of the same kind of state. The job is to find the lessons in both and extract them
into a strict-schema data file in OCE's version control. Homing the lessons in the Practice or in
OCE (integration) is a separate process; this work hands it that file and stops.

- **The integration process** gains every lesson stated whole, with its evidence, readable after
  the sources are gone.
- **The owner** gains a checkout that can be deleted with no work and no lesson lost.

## 2. The bar: lessons, state and configuration

The bar for a lesson is the `graduate` skill's: a settled lesson, pattern or decision, validated by
implementation, by a later session uncorrected, or by an owner correction; not a hypothesis, a
record of work, lane state or history. Within it, three kinds are told apart (the owner,
2026-12-21: "state and config are not lessons"):

- **An applicable lesson**: something learned that changes how work is done, statable without the
  particulars of this repository's situation at a moment. Only these are extracted.
- **Repository state**: what was the case at a time, such as a branch's condition, a file's
  contents or a job's status. Not extracted.
- **Repository configuration**: a setting, a value, a path, a credential's location. Not
  extracted.

Each lesson's home is probed against `origin/main` and read: **homed** (a home on main states it in
full), **partly homed** (a home states part of it; the lesson records the gap) or **unhomed**. An
earlier pass's verdict is a pointer, re-checked, never inherited. This extraction wrote only what
was not homed in full; the owner has since ruled that a home found is never a reason to drop an
item (§6). Text that describes work left
below a draft pull request goes to the unlanded-work check, not to the lessons file.

A lesson is made safe for a public repository before it is written: stated as true of any
checkout; no person's name (the owner is "the owner", an agent is named by role); no
organisation-internal or partner material, nothing private to the project-management repository,
no home path, no secret, no address of a Claude conversation. A quote is kept only if it passes the
same test; otherwise the evidence carries a paraphrase. A lesson that cannot be stated publicly is
restated at a granularity that holds without the private particulars. Before the lessons' pull
request merges, a second reader briefed for privacy reads every lesson.

## 3. The tooling

The owner, 2026-12-21: "I want the lesson file's tooling to be kept to an absolute minimum, and to
start with the question "do we need tooling here?"". What the answer required was built, and
merged, with pull request #471:

- one JSON Schema file, under `agent-tools/src/validators/` (the owner, 2026-12-21: "all schemas
  and ontologies must be structured data");
- one validator with unit tests, beside it;
- one command, wired as the last segment of `repo-validators:check`, because the test cache's
  inputs exclude `.agent/`, so a unit test alone would not run again when the data file changes;
- one data file of lessons, in the operational memory tier.

All four were temporary by design. They were removed together in the pull request that wrote the
last lesson into its home.

Home paths and secrets are refused by what OCE already has: the `machine-local-paths` validator, the
secret scan and gitleaks.

The file is temporary. The integration process removes each lesson in the pull request that lands
its home, or removes it as rejected in a pull request whose description gives the reason. The pull
request that removes the last lesson removes the data file, its schema, its validator and its
command together.

## 4. Method

Each read was made first-hand by a strong-tier Implementer, item by item, against the bar of §2.

1. **The unlanded-work check.** The state of every local branch of the earlier checkout, derived
   from git and GitHub against the Engraph fork's `main`, and every loose item settled.
2. **A first-hand read of the earlier passes' residue lists.** The "unhomed" and "still to write"
   lists, all in the 2026-10-01 pass's working folder: every item read whole and its home probed.
3. **Seeded random samples of the three bodies no earlier pass assessed.** For each body a script
   enumerates the population, and a seeded shuffle (seed 20261221) chooses 40 units. Each unit is
   read whole, judged against the bar, and its home probed by `git grep` over `origin/main` in
   `.agent` and `docs` (and `agent-tools/src` for the comms stream), less buffers, archives, state,
   experience, reports and research.

The three populations:

- **Coordination records' free text**: 5,102 distinct values: claim intents 2,000; closure
  summaries 1,963; heartbeat bodies 710; handoff files not on `main` 237; commit-queue notes 186;
  claim notes 6.
- **The comms event stream**: 5,320 narrative and directed events, 5,312 in the earlier checkout
  and 8 in the seat. Lifecycle heartbeats and heartbeat-tagged narratives are excluded; the
  heartbeat bodies are in the coordination population.
- **The earlier checkout's other authored files**: 319 untracked or ignored text files, 239 of
  them in one consolidation working folder. Excluded by pattern before the draw: dependencies,
  build output, logs, environment and credentials files, the coordination records and comms events
  (the other two populations), cloned repositories, and private reference folders excluded by
  name.

Dropped unread, holding no free text or no agent work: watcher seen-files and watcher heartbeat
files, skill-use records, plan-skill eval traces, the rendered shared comms log, cloned
repositories, organisation-internal and partner reference material (never read, and never to enter
a public repository), runtime logs and data, and secrets (never opened).

The samples' proofs (the enumeration and sampling scripts, the chosen lists and the per-unit
decisions) are in
[`local-state-lesson-extraction-2026-12-21/`](local-state-lesson-extraction-2026-12-21/README.md).

## 5. Measured yields

The samples and the first-hand read:

| Body | Population | Read | Lessons | Homed in full on `main` | State or configuration | Other |
| --- | --- | --- | --- | --- | --- | --- |
| Earlier passes' "unhomed" and "still to write" lists (first-hand, whole) | 77 items | 77 | 3 | 42 | 25 | 7 not lessons for other reasons |
| Coordination records' free text (sample) | 5,102 | 40 | 0 | 4 | 36 | 0 |
| Comms event stream (sample) | 5,320 | 40 | 2, both partly homed | 3 | 32 | 3 point at a lesson whose substance is elsewhere |
| Earlier checkout's other files (sample) | 319 | 40 | 4, all partly homed | 15 | 21 | 0 |

Of the first-hand read's three lessons, the reader lists gave 0 of 45 items, the "still to write"
list 1 of 5, and the list "to the frictions audit" 2 of 27. No fully unhomed lesson was found in
the 120 sampled units; every lesson the samples found refines a rule already on `main`. The four
lessons of the files sample all come from napkin-style blocks and analysis files.

The reads that followed the samples, each item read whole and its home probed against `origin/main`:

| Body | Read | Lessons found | Written to the data file | Dropped as homed in full |
| --- | --- | --- | --- | --- |
| The aimed read: napkin-style and analysis files of the earlier checkout | 33 files | 11 (5 unhomed, 6 partly homed); 169 items homed, 25 state or configuration, 6 other, 8 private and written nowhere | LSL-0004 to LSL-0017: the 11, and 3 of the samples' 6 lessons that still stood at source | the samples' other 3 |
| A seeded sample (seed 20261222) of the untracked handoff files | 40 of 235 | 10 (5 unhomed, 5 partly homed), in 10 files | 7, LSL-0018 to LSL-0024 | 3 |
| The coordination records' free text, all of it extracted by script and folded into classes, leaving 3,272 distinct values | the 3,272, by two readers | 5, none wholly unhomed | 3, LSL-0025 to LSL-0027 | 2 |

So the first-hand read's three lessons are LSL-0001 to LSL-0003, and the data file held 27 lessons
in all, each since written into its home. Wholly unhomed lessons were found: 5 in the
aimed read and 5 in the handoff sample, where one file in four held a lesson. Every comms event was
extracted by script (5,320 events, 8,061,521 bytes) and none was read beyond the sample.

The unlanded-work check: all 28 local branches of the earlier checkout are landed on the fork's
`main`. Of the loose items, three temporary source files were a third party's and are not kept;
the gh write guard's design and test cases are carried in friction F-183 (draft pull request
#470); three documents were preserved outside this repository at the owner's ruling.

## 6. The decision

The Director first decided, from the samples alone, that no fleet is run on any body. The reads of
§5 that followed found wholly unhomed lessons and a rate of one handoff file in four, so that
decision rests on the samples only and does not settle the unread bodies.

What stands:

- The aimed read, the handoff sample and the read of the coordination records' folded free text
  are done, and their lessons are in the data file on `main`.
- The unread bodies (§8) are not read as a pipeline of readers. How their knowledge reaches its
  home is a separate question, of placing knowledge by near deterministic means, which the owner
  set on 2026-12-21: "All useful knowledge needs a home, we don't reject knowledge because we don't
  know where to put it. However, we should know where to put it. Not being able to identify a home
  means either a flaw in our analysis, or a missing home which we must create." So an item found
  homed in full is checked against that home and added to it, never dropped for having one; the
  items this extraction dropped as homed in full were dropped by its earlier bar (§2).

## 7. Cost

Tokens as the harness reported them: each figure is the agent's context at its last turn, not
what the job spent, which is the sum over every turn (the field notes of 2026-12-21).

| Step | Tokens |
| --- | --- |
| Unlanded-work check | 243,304 |
| Tooling: the answer | 146,378 |
| Tooling: the build | 170,239 |
| First-hand read of the residue lists | 249,921 |
| Sample: coordination records' free text | 153,042 |
| Sample: comms event stream | 179,924 |
| Sample: earlier checkout's other files | 285,907 |
| Total | 1,428,715 |

The aimed read reported 253,207 and the handoff sample 195,317. The handoff sample's spend, summed
over its turns from the transcript, was 21,085,499.

## 8. What remains

1. The unread bodies of the earlier checkout: 195 of its untracked handoff files; its comms
   events beyond the sample; its other authored files that the aimed read did not take; and 109
   rows of the 2026-10-01 pass's table. How their knowledge is reached is the question of §6.
2. The pre-deletion check of the earlier checkout, by script: every file hashed against the git
   stores that hold the project's work, listing what exists nowhere else; the unlanded-work derivation run again from git and GitHub finds nothing below a draft pull request; no worktree, watcher or
   claim of the earlier checkout is live; and the names of the private reference folders are listed
   for the owner, unread, so that the deletion is made with them in view.
3. The deletion of the earlier checkout, which is the owner's own act. For that checkout the owner
   ruled "we process them, then we delete the checkout", so ADR-199's three-month floor for local
   state events does not hold for it.
4. Integration: done for the 27 lessons, each written into its home by the `graduate` skill (the
   archived node `local-state-lessons-integration`).
5. The session-state records of §9 (N7), at the owner's decision.

## 9. Session-state records that belong to a session (N7)

The owner's requirements (2026-12-21): "The new schema must allow zero free text fields. None of
those files should contain descriptions of work, only state. Work can be uncommiteed, committed
but not pushed, pushed but not in a PR, in a draft PR, in an open PR -- no other states are
allowed, and work is never considered complete or safe until it is in at least a draft PR"; and
point 3: strict and enforced, short retention, "they belong to a session, not to a piece of
work".

### Where OCE stands

In `agent-tools/src/collaboration-state/schemas/` (read 2026-12-21), these string fields carry no
enum, constant, pattern or format: in `active-claims.schema.json`, `claim.thread`,
`claim.intent`, `claim.notes`, `claim.handoff_record_path`, `claim.role`, `area.patterns[]`,
`closure.summary`, `evidence_ref.ref`, `evidence_ref.summary`, the `agent_id` fields
`agent_name`, `platform`, `model`, `session_id_prefix`, and the legacy `intent_to_commit`
fields (`files[]`, `commit_subject`, `staged_bundle_fingerprint`, `staged_name_status`, `notes`); in `comms-event.schema.json`, for a lifecycle event (a heartbeat is one, tagged
`heartbeat`), `event_id`, `event_type`, `thread`, `claim_id`, `title`, `subject`, `body`,
`tags[]`, and the same `agent_id` fields; in `commit-queue-intent.schema.json`, `files[]`,
`commit_subject`, `staged_bundle_fingerprint`, `staged_name_status`, `notes` and the `agent_id`
fields. The watcher heartbeat and presence files (`watcher-heartbeat.ts`, `watcher-presence.ts`)
have no schema file. `collaboration-state-conventions.md` keeps `closed-claims.archive.json`
"never deleted". The free-text fields hold descriptions of work: the sample of §5 found 36 of 40
of their values to be state or configuration, and no lesson.

### The design

Every field is an id, an enum, a number, a boolean, a timestamp, or a reference whose pattern
comes from a closed set: UUID, commit SHA, pull request number, a repository tree path or glob
checked against the tree, a branch name checked to exist in git at write time. Every record
carries the session's identity id (PDR-076a's UUID) as its required owner key.

| Today's string field | Becomes |
| --- | --- |
| `agent_id.agent_name` | removed; the identity UUID is the key, and names are rendered from the identity registry |
| `agent_id.platform`, `agent_id.model` | enums of the platforms and model ids the agent-identity tooling supports |
| `agent_id.session_id_prefix` | removed; the UUID carries it |
| claim `thread` | removed: a claim belongs to its session |
| claim `intent`, `notes`, `closure.summary`, `evidence_ref.summary` | removed |
| claim `handoff_record_path` | removed |
| claim `role` | a closed list: the roles defined in `.agent/sub-agents/roles.md`, taken by reference (below) |
| `area.patterns[]` | tree globs, each checked to match at least one tracked path at write time |
| `evidence_ref.ref` | removed with closure evidence; see below |
| closure `kind` | removed with the closure: a record ends with its session and is not kept closed |
| heartbeat `title`, `subject`, `body`, `tags[]`, `thread`, `event_type` | heartbeats leave the comms stream for a session-state record of `session_id`, `branch`, `claim_ids[]`, `at` |
| heartbeat `event_id`, `claim_id` | UUID patterns |
| commit-queue `files[]` | tree paths checked at write time |
| commit-queue `staged_bundle_fingerprint` | a SHA-256 hex pattern |
| commit-queue `staged_name_status` | an array of `{status: enum A, M, D, R, C, T, path}` |
| commit-queue `commit_subject`, `notes` | removed |
| claim `intent_to_commit` (a UUID pointer) and the legacy `intent_to_commit` definition with its `files[]`, `commit_subject`, `staged_bundle_fingerprint`, `staged_name_status`, `notes` | removed from `active-claims.schema.json`; the commit queue's own schema is the one home, as the rows above |
| `closed-claims.schema.json` | retired with the closed-claims archive |
| watcher heartbeat and presence files | a schema of `session_id`, `pid`, `at`, `watching: enum` |

**The claim's role, and the two ontologies.** The owner, 2026-12-21, agreeing that the claim's
`role` becomes the fixed list of roles from OCE's roles file: "Yes, and that becomes a link
between the role ontology and the events ontology, both of which must live in the Practice
folders." So:

- The claim's `role` field (today any text, written by `claims open --role`) is a closed list:
  the roles defined in `.agent/sub-agents/roles.md`. Its one reader today, found by a search of
  `agent-tools/src` on 2026-12-21, is the status line
  (`agent-tools/src/claude/statusline-session-shape.ts`), which shows the session's own role and
  marks a team as directed when any fresh claim's `role` is exactly `director`; that reader moves
  to the closed list with the field.
- The events' schemas take their role values from the role ontology by reference, so the list is
  defined once and cannot drift. "By reference, defined once" is the Coordinator's reading of "a
  link", for the owner to correct.
- Where each lives today: the role ontology in `.agent/sub-agents/roles.md`, which the Practice
  Core's `index.md` names as the one Core member kept outside `.agent/practice-core/`; the events
  ontology (the event, claim and record schemas) in `agent-tools/src/collaboration-state/schemas/`,
  read by `collaboration-json-validation.ts`. OCE's own definition puts the Practice's substantive
  content in `.agent/` (`.agent/practice-core/practice.md`, §Tooling: "substantive content lives
  in `.agent/`"), and its tooling in `agent-tools/` (`.agent/README.md`). So the events ontology
  is today in the Practice's tooling, not in its folders, and re-homing it under `.agent/`, with
  the code then reading it from there, is part of N7's work. This design names that requirement
  and does not design the move.
- The owner, 2026-12-21: "all schemas and ontologies must be structured data". So each ontology
  is held as structured data, a typed data file a program reads and validates, in the Practice's
  folders. The role ontology is today prose in `.agent/sub-agents/roles.md`: N7 defines the roles
  in a structured data file, which the events' schemas reference for their role values, and from
  which the prose is derived or against which it is checked, so there is one definition. Which of
  the two (derived or checked) is N7's own design. The events ontology is already structured
  data in form: the schemas under `agent-tools/src/collaboration-state/schemas/` are JSON Schema
  files (draft 2020-12, read 2026-12-21); what N7 changes for it is their home, not their form.
- `roles.md` is a member of the Practice Core (`.agent/practice-core/index.md`). PDR-003, which
  bars subagents from writing the foundational Practice documents, does not name `roles.md`: its
  set is the Core's plasmid trinity and its verification companion, the agent entry point, the
  principles document, the testing-strategy document, "and any directive document that operates
  at the same authoritative layer". As a Core member that defines every role, it is read here as
  at that layer, so N7's change to it is made by a session, not a subagent.

**State of work is derived, never stored as an assertion.** When a tool needs the state of a
session's work, it derives it from git and GitHub (`compute-dont-hope`;
`validators-must-recompute-not-just-record`) as one of the five states, in this order:
`uncommitted`, `committed-not-pushed`, `pushed-no-pr`, `draft-pr`, `open-pr`. There is no other
state; the owner agreed this reading on 2026-12-21. A session with no work has no work state (the
field is absent). A merged or closed pull request ends the record.

**A session that ends below a draft pull request.** At close the tool derives the state of the
session's branch. In the first three states the close command refuses and prints the branch and
its state, and the session's checkpoint reports it to its caller as not safe; nothing records the
work as complete.

**Retention.** A session's records end with the session. A record whose session is not live is
removed by the same ordinary means as any other record, however its session ended; there is no
separate mechanism for it. The closed-claims archive is retired. These records hold no text, so
ADR-199's extraction route does not apply to them.

**Enforced.** JSON Schemas with `additionalProperties: false`, a unit test that walks every schema
and fails on a string with no enum, constant, closed-set pattern or format; the CLI writers refuse
anything else (`state-io-write-validators.ts`); `validate-collaboration-state` refuses it in the
gate.

**Where a session's knowledge goes instead.** What a session learns goes to the field notes as it
happens (`field-notes-always-active`); what another seat must know now goes as a comms event or a
direct message; what work remains is a branch in at least a draft pull request, described there.

**What this touches** (paths in this tree): the three schemas above, `closed-claims.schema.json` (retired) and a new watcher schema;
`agent-tools/src/collaboration-state/` (`claims.ts`, `cli-claim-commands.ts`,
`cli-claim-handoff-commands.ts`, `claim-reports.ts`, `claims-open-watcher-gate.ts`,
`cli-argv-parse.ts`, `comms-heartbeat-body.ts`, `comms-heartbeat-cli.ts`, `watcher-heartbeat.ts`,
`watcher-presence.ts`, `commit-queue-store.ts`, `state-io-write-validators.ts`, `state-schemas.ts`,
`collaboration-json-validation.ts`); the status line's `agent-tools/src/claude/statusline-session-shape.ts`;
the schemas' new home under `.agent/`, and `.agent/sub-agents/roles.md` as the source of the role list;
`agent-tools/src/validators/collaboration-state/` and `claim-freshness/`; the rules
`liveness-heartbeat-cron.md`, `register-active-areas-at-session-open.md`,
`check-singleton-per-window.md`, `comms-all-channels-watcher.md`,
`use-monitor-for-event-driven-wake.md`, `respect-active-agent-claims.md`; the skills
`start-right/references/claims-and-identity.md`, `start-right/references/team-bootstrap.md`,
`change-custody/commit/references/primary-queue.md`, the `checkpoint` close,
`graduate/references/steps-7c-7d.md`; `.agent/memory/operational/collaboration-state-conventions.md`,
`.agent/state/README.md`, ADR-199, PDR-094, PDR-078 and ADR-186. Main heads this way only in
part: #462 and #467 settle retention of local state events, keep heartbeats as comms events, and
say nothing of free text, sessions or the state of work. No merged work and none of the four open
pull requests on the Engraph fork (#463 to #466, listed 2026-12-21) makes these records text-free
or session-owned.
