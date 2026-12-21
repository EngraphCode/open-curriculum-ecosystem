# Extracting the lessons in two checkouts' local state: the design

Status: sketch, written 2026-12-21 (clock read at 12:03:12Z) on a branch cut from `origin/main`
at `7f72ff5db` (2026-12-21T11:56:19Z), so it is built on PDR-094 v6 and ADR-199 §"Retention of
local state events" as they stand after pull requests #462 and #467. It governs no work until
the owner has seen it. The work plans it orders are the four delivery nodes named in §7.

## 1. The job, and who gains

The earlier checkout of OCE on the owner's laptop is to be deleted once its git-ignored state
has given up its lessons. The seat checkout holds a smaller amount of the same kind of state.
The job is to discover, assess, identify and extract the lessons in both into one strict-schema
file in OCE's version control. Homing the lessons in the Practice or in OCE (integration) is a
separate process; this work hands it that file and stops.

- **The integration process** gains every lesson stated whole, with its evidence, its
  provenance and today's home checked, in a form a program validates. It can run after the
  sources are gone.
- **The owner** gains a checkout that can be deleted with nothing lost, and a record that says
  so by what was read, not by assertion.

## 2. What the Practice already says, and what this design builds on

- **The graduate skill is the method.** Its `dedicated-knowledge-curation` mode is the mode of
  this work. The steps that apply are step 3 (sweep ephemeral surfaces), step 3a (the
  watermark and provenance gates, and "the prior pass's yield sizes the next pass's depth"),
  the experience and pattern audit of steps 4 and 5, step 7a's ADR-shaped and PDR-shaped scan,
  the 7b stability and natural-home tests, and `references/buffers.md`: the analysis table
  with its closed verdict vocabulary (homed, superseded, tracked, released, unhomed, private,
  check), the doctrine-path probe with a known-positive control term, the PDR-098 recurrence
  check, and the rescue-set shape ("a machine-readable keep-set ... first-class consolidation
  intake"). Step 7's local-facts rule ("would the sentence be true, and useful, for someone
  who cloned the repository into another organisation") is how each lesson is stated.
- **Where this work stops inside the skill.** It stops after the verdict of each item and
  before the homing act: the 7b outcome "both met, create the permanent doc entry first" and
  the buffer protocol's `graduated` disposition are not done here. What 7a would put to the
  owner as ADR and PDR candidates is carried in each lesson's `kind` and destination advice
  instead. The integration process picks up at 7b: it reads each lesson, decides stable and
  natural home, writes the home, and removes the lesson from the file.
- **Retention (ADR-199, PDR-094 v6, #467).** An event whose knowledge has been extracted is
  deleted; an event nothing was extracted from is archived, and the archive is deleted oldest
  first past 30,000 events, never under three months old. The provenance check must read 0
  violations before an event leaves.
- **The earlier checkout's comms stream has already been swept.** The graduation pass of
  2026-12-12 and 2026-12-13 (thread record
  `.agent/memory/operational/threads/continuity-memory-and-knowledge-flow.next-session.md`,
  piece 4) swept it through 2026-12-03T18:44:17.986Z, its last event, moved all 5,525 live
  events to its archive (archive 21,105 files, recounted 2026-12-21: 21,104 events and the
  retired `manifest.jsonl`), ran the provenance check to 0 violations and extended the digest
  `.agent/reference/comms-cited-events.md` to the 35 cited events. It read 405 events, 14 newer
  handoff records and a heartbeat sample first-hand, and counted the 2026-10-01 indexes as the
  sweep of 202 handoff records. The same record states the limit: the events before
  2026-09-25T11:17:35Z were swept through analyst outputs, and 1,395 of the non-lifecycle events
  of 2026-09-25 to 2026-10-03 were walked through analysts; no seat read those first-hand.
  This design does not pay for that sweep twice. It tests it (§5, WP4).
- **Fleets** follow `.agent/rules/fleet-design-review-before-expensive-fleets.md`: pilot leg per
  phase, hand yield sample first, tier per phase, an enforced budget, lower-tier readers with a
  top-tier writer who opens the source for every claim written.

## 3. Scope: every kind of state, read or dropped

Counts are this design's recounts of 2026-12-21 unless marked as another agent's.

### Read for lessons

| Kind | Where | Size | How read | Plan |
| --- | --- | --- | --- | --- |
| Seat comms events | seat, `comms/` | 8 events | whole, first-hand | WP1 |
| Seat closed claims | seat | 5 | whole | WP1 |
| Seat pre-compact observations | seat, `.claude/logs/` | 1 file, 2.0 MB | script lists non-empty `custom_instructions`; those read | WP1 |
| Seat worktree output files | two seat worktrees | listed at pickup | prose files read whole | WP1 |
| Handoff records after 2026-10-01 | earlier, `handoffs/` | 15 files, 188 KB | none: 14 read by the 2026-12-13 pass; the 15th read whole | WP2 |
| Handoff records not in the 2026-10-01 indexes | earlier, `handoffs/` | at most 163 files, of 3.6 MB before 2026-10-01 | listed by script; 5 read; the rest sized by that yield | WP2 |
| Archived handoffs, conversations, sidebars | earlier, `archive/` | 22 files | whole | WP2 |
| Drafts, conversations, escalations, owner-jobs, review-rebudgets, cross-worktree-work-state | earlier | 43 KB | whole | WP2 |
| Agent-written files in `reference-local/` | earlier: the Director's working folder (212 KB), the usage-insight reports (50 KB), the three upstream-RFC notes, the next-session note, the identity-anchor note | about 290 KB | whole | WP2 |
| Prose in loose worktree and `tmp/` files | earlier, `.claude/worktrees/` (20 `.md`, 12 `.diff`), `tmp/` | listed at pickup | `.md` whole; a `.diff` only to name unlanded work to the Coordinator | WP2 |
| Heartbeat bodies | earlier, `comms-archive/` | 10,621 events, 710 distinct bodies, 173 K chars | distinct values only | WP3 |
| Claim intents, closure summaries, notes | earlier, `closed-claims.archive.json` | 1,995 intents (312 K chars), 1,958 summaries (274 K chars), 6 notes | distinct values only | WP3 |
| Commit-queue notes | earlier, `archive/` | 378 notes (another agent's count) | distinct values only | WP3 |
| Analyst-swept comms events | earlier, `comms-archive/` | strata of §5 | a stratified sample, first-hand | WP4 |

The other agent's check of 2026-12-21 read 50 distinct values of each free-text field and found
substance in 2 of 50 heartbeat bodies, 4 of 50 claim intents, 5 of 50 closure summaries and 1 of
6 notes: a tool behaviour finding, a warning of complete but uncommitted work in a named
worktree, a rule on lockfile merges, and two intents saying follow-up pointers "live only on
untracked lane-closed comms events". That is why heartbeats and claims are read here.

### Dropped unread, with the reason

- **Watcher seen-files and watcher heartbeat files** (`comms-seen/`, 724 files): lists of event
  ids and liveness stamps, no free text (the other agent's check).
- **Skill-use records** (`.agent/skills/**/logs/use.jsonl`, both checkouts): each record holds
  only `at`, `session`, `platform`, `by`, `how`, `skill` and `authoring`; no text to hold a
  lesson.
- **Plan-skill eval traces** (30 files): transcripts of eval runs answering fixed cases; the
  results and manifests that judge them are tracked already.
- **`shared-comms-log.md`**: rendered from the events; the events are the source.
- **The analysis working folders.** `comms-analysis-2026-07-31/` holds the input windows of
  that run (rendered events and a partition), not findings. The findings of
  `comms-analysis-2026-09-25/` are the decision tables committed at
  `.agent/research/agentic-engineering/continuity-memory-and-knowledge-flow/consolidation-2026-09-25/`.
  `comms-analysis-2026-10-01/` holds rendered bundles of events (inputs), a map of the doctrine
  homes as they stood (derived from tracked files) and measurement folders; its readings are
  what WP4 tests, through the events themselves.
- **The 2026-09-06 consolidation's working folder** in `reference-local/` (425 files, 6.0 MB):
  a landed pass's working material; WP2 confirms the pass's pull request merged and reads its
  top-level notes only if it did not.
- **Cloned repositories** in `reference-local/repos/` (526 files, 7.0 MB): other repositories'
  code, held for reference.
- **Organisation-internal and partner reference material** in `reference-local/` (internal
  chats, briefings, submissions, research for other bodies, design and framework material):
  not agent work, holds no lessons of the Practice, and must not enter a public repository.
  Whether any of it is kept anywhere before the checkout goes is the owner's (§9, Q5).
- **Runtime logs and data**: the HTTP app's `.logs/` (1,390 files), bulk downloads, build and
  gate logs in `tmp/` and `.claude/worktrees/` (`.log`, `.out`, `.err`), commit-message drafts.
- **Secrets**: `.env.local` files and a credentials file in `.agent/state/`. Never opened.
- **Active claims, commit-queue entries without notes, conversation and escalation shells**:
  identity and state metadata; their free text, where any, is in the WP3 fields.
- **The comms archive beyond the WP4 sample**: swept by the 2026-12-12 pass (§2); read further
  only by WP4's rule.

## 4. The extracted file

### Shape, and what it is based on

The file is a rescue set in the sense of `graduate/references/buffers.md` ("a machine-readable
keep-set ... first-class consolidation intake"), drained by the integration process. Its rows
are the buffers protocol's analysis table carried as data, keeping only the verdicts that leave
work for integration (`unhomed`, a partial home, and a home the lesson recurred despite, which
PDR-098 makes recurrence evidence). Lessons with the verdicts homed, superseded, tracked or
released are not written: they leave nothing to integrate. The `private` verdict is not written
here (§6). The evidence citation follows the corpus-analysis grounding shape
(`agent-tools/src/corpus-analysis/judgment-schemas.ts`: a dated quote).

### Format and gate

OCE's typed data files are JSON held by a zod `strictObject` schema in `agent-tools`, checked by
a validator script wired into the root `repo-validators:check` (the pattern of
`validators/family-conformance/`). So:

- data: `.agent/memory/operational/local-state-lessons.json`;
- schema and validator: `agent-tools/src/validators/local-state-lessons/`, run as
  `validate-local-state-lessons`, added to `repo-validators:check`.

### Fields (closed, every enum additive only by reviewed change)

```text
{ schema_version: "1.0.0",
  lessons: [                                   // min 1: an empty file is deleted, not kept
    { id: "LSL-0001",                          // assigned by the append script, never reused
      statement: string,                       // the lesson whole, 40..2000 chars,
                                               // true of any checkout (graduate step 7)
      kind: "rule" | "pattern" | "practice-decision" | "architecture-decision"
          | "tool-behaviour" | "owner-ruling" | "workspace-gotcha",
      evidence: [                              // min 1
        { checkout: "earlier" | "seat",
          source_kind: "comms-event" | "heartbeat" | "claim-intent" | "claim-summary"
                     | "claim-notes" | "queue-notes" | "handoff" | "state-file"
                     | "reference-local" | "worktree-file" | "pre-compact",
          locator: string,                     // event id, claim id, or path relative to
                                               // the checkout root; no home path
          observed_at: ISO-8601 datetime,
          observed_at_from: "created_at" | "claimed_at" | "closed_at" | "in-text"
                          | "file-mtime",
          quote: string } ],                   // <= 400 chars, verbatim, screened (section 6)
      basis: "observation" | "recurrence" | "owner-ruling" | "validated",
      home_today:
          { status: "unhomed", probe: string } // the probe terms and the control term
        | { status: "partial", paths: [string], gap: string }
        | { status: "recurred-despite-home", paths: [string] },
      destination: { class: "practice" | "oce", candidate_paths: [string] } } ] }
```

The validator recomputes what it can rather than trusting a field
(`validators-must-recompute-not-just-record`):

- `basis: "observation"` requires exactly one evidence item; `"recurrence"` at least two with
  distinct locators (`one-instance-is-an-observation`).
- Every path in `home_today` and `destination.candidate_paths` exists in the tree.
- No two lessons cite the same evidence locator and quote (the duplicate guard across windows).
- No string holds an absolute home path, an email address, a claude.ai address or a secret; the
  existing `machine-local-paths` and `code-owner-names` validators, the secret scan and gitleaks
  run over the file as over every tracked file.
- Ids are unique and match `^LSL-\d{4}$`.

`destination.class` is advice to the integration process: `practice` where the lesson would
hold in another Practice-bearing repository (the PDR adopter test of step 7a), `oce` where it is
about this repository's product or engineering.

### Temporariness

- **Removal condition**: the file is drained by removal, as `pending-graduations.md` is. The
  integration process removes each lesson as its home lands, in the pull request that lands
  the home (buffers.md: "a drain rides the PR that carries its home"). The validator refuses
  an empty `lessons` array, so the pull request that removes the last lesson must also delete
  the file, its schema, its validator and its entry in `repo-validators:check`. No date is
  needed and none is written.
- **Owner of the removal**: the integration process's own plan, whose last acceptance criterion
  is that the file and its gate are gone. Until that plan exists, the Coordinator owns it; the
  hand-off in §8 makes it explicit.

## 5. The process: discover, assess, identify, extract

Each item passes four acts, all first-hand by the writing seat except where WP3's readers
point:

1. **Discover**: list the kind's items by script, with sizes (the inventory).
2. **Assess**: read the item whole; decide whether it states a lesson, as against a record of
   work, lane state or history (one-home's kinds help: history and decisions about one piece of
   work are not lessons).
3. **Identify**: state the lesson for any checkout; run the buffers.md probe over `.agent` and
   `docs` (less buffers, archives, state, experience, reports and research), control term first,
   then read the homes it points at; give the verdict; and search the subject, not only the
   words.
4. **Extract**: for `unhomed`, partial and recurred-despite-home verdicts, screen (§6), then
   append by the append script, which assigns the id and merges evidence into an existing
   lesson whose statement the seat judges the same (a lesson can span several events).

**Recall.** WP4 is the recall check of the earlier sweep: a stratified sample of analyst-only
events, body-read first-hand, every one probed. Strata: before 2026-09-25T11:17:35Z, by month
(2026-07, -08, -09); and 2026-09-25 to 2026-10-03. Twenty events per stratum, always including
every lane-closed, owner-word and directed event and every body over 4,000 characters drawn by
the sampling script (step 3a's sample composition), 80 events in all. Rule, fixed now: a
stratum whose sample yields no unhomed lesson is accepted as swept; a stratum that yields one or
more is read whole first-hand in a further slice, priced from the sample's measured tokens per
event, started at the Coordinator's go. For WP3, the writer hand-reads 50 items the readers
marked as a record of work; one substantive item among them re-runs the batch at the next tier.

**Not paid for twice.** The 2026-12-12 pass's sweep stands except as WP4 tests it; the
2026-09-25 decision tables are tracked; the 939 manifest dispositions marked absorbed and the
2026-10-01 bundles are not re-read, because the events behind them are what WP4 samples.

## 6. Making each lesson safe for a public repository

OCE is public. Every lesson is screened before it is appended, by the writing seat:

- stated as true of any checkout, with local facts taken out (graduate step 7);
- no person's name: the owner is "the owner", an agent is named by role; no organisation's
  internal material, no partner material, nothing private to the project-management repository,
  no home path, no secret, no address of a Claude conversation;
- a quote is kept only if it passes the same test; otherwise it is shortened to a passage that
  does, or the evidence item carries its locator with a paraphrase marked as such;
- the validators of §4 then run, and `pnpm check` is green before the commit.

A lesson that cannot be stated without private content is not written to OCE. The writing
seat names it to the Coordinator in its hand-back by locator and kind only, and the owner
decides its home (§9, Q6).

## 7. Work plans, in order

Each is one bounded job for one Implementer with its own pull request; each pulls `origin/main`
before it starts and before it opens its pull request. Estimates are tokens, raw and doubled;
the doubled figure is each job's tripwire.

| Order | Delivery node | Tier | Estimate |
| --- | --- | --- | --- |
| 1 | `local-state-lessons-file-and-sample`: the schema, validator, append script and the first sample (seat state whole; five old handoff records; 100 distinct claim texts) | strong | 150k / 300k |
| 2 | `local-state-lessons-earlier-checkout-files`: the files of §3 rows WP2 | strong, first-hand | 250k / 500k, plus the priced remainder of uncovered handoffs if its sample yields |
| 3 | `local-state-lessons-coordination-free-text`: the distinct free-text values | readers medium, writer strong | 450k / 900k |
| 4 | `local-state-lessons-comms-recall-check`: the WP4 sample | strong, first-hand | 120k / 240k |
| 5 | The pre-deletion check (§8), no pull request | strong | 40k / 80k |

The sample pull request (order 1) is merged and read by the Coordinator and the owner before
order 2 starts: it shows what a lesson looks like in the file and how many survive the probe.
Orders 2 to 4 append to one file, so they run in order, not at once.

**Order 3 is a fleet.** The Coordinator starts it (an Implementer starts no workflow). Phases:
a script normalises the distinct values (stripping ids, hashes, branch names and times) and
deduplicates them, measuring the count that remains; readers on the medium tier take batches of
about 20k tokens and return, per value, `substance | record-of-work | metadata` with a one-line
reason and nothing else; the strong-tier writer opens the source of every value marked
substance and runs §5's acts on it. The 450k estimate is about 190k tokens of distinct text read
once by readers, about 120k for the writer's reads of the roughly 8 per cent the 50-value
samples suggest, and the rules each leg loads. It is set again from one measured pilot batch
before launch, and the budget is enforced in the script. The doubled figure is over the ~500k
line, so the fleet rule's small adversarial design review runs before the owner prices it.

## 8. Before the earlier checkout is deleted

The deletion is the owner's act. The pre-deletion check, run by an Implementer and reported to
the Coordinator, confirms:

1. orders 1 to 4 merged, and any WP4 or WP2 remainder slice they started merged; a slice in
   any of the five states of work (uncommitted; committed but not pushed; pushed but not in a
   pull request; in a draft pull request; in an open pull request) is not done, and below a
   draft pull request it is not safe;
2. every kind in §3 has its end: read, with its plan merged, or dropped for its stated reason;
3. the provenance check over the earlier checkout's events against `origin/main` at that moment
   reads 0 violations (no event cited in a permanent doc leaves without inline-quote or digest
   coverage);
4. no work of the earlier checkout is in the first three states: computed from git and GitHub
   (every branch and stash against its remote and its pull request), not asserted; the 25 local
   commits are in draft pull requests on the Engraph fork, and the separate stash check's
   result is recorded;
5. no worktree, watcher or claim of the earlier checkout is live;
6. the owner's answers to §9 Q1, Q5 and Q6 are carried out;
7. the hand-off to the integration process exists: the file's path, its schema, this design,
   and the removal duty of §4.

## 9. Questions that are the owner's

**Q1. The three-month floor.** ADR-199: "No archived event whose `created_at` is less than three
calendar months before the pass clock is deleted, even when the archive is over the
threshold." The owner, 2026-12-21: "There is no advantage to moving the old checkout files, we
process them, then we delete the checkout." The earlier checkout's archive holds events up to
2026-12-03, under three months old. Advice: delete with the checkout; the floor protects a
working checkout's mining substrate, and this design extracts first.

**Q2. A new buffer file.** `graduate/references/buffers.md`: "Do not create new drainable-buffer
child files as a capture, overflow, decomposition, or fitness-management strategy." The owner,
point 4: "I would like the lessons extracted into a strict schema file, but not integrated into
permanent homes yet." Advice: the owner's word governs this one file; it takes the existing
rescue-set shape, and its gate forces its deletion when drained.

**Q3. Assessed or not.** The owner: the earlier checkout "holds state that has not been assessed
yet". The thread record: its comms "are swept through 2026-12-03T18:44:17.986Z, its last
event". Advice: accept the sweep and test it by WP4, rather than re-read 5,312 substantive
events; the files outside the comms stream are the genuinely unassessed part, and WP2 and WP3
read them.

**Q4. Is the temporary file a durable home for ADR-199?** ADR-199: "Once any knowledge has been
extracted from an event into a durable home, the event is deleted." The owner, point 4: the
file "will be strictly temporary". This decides whether the seat's own extracted events are
deleted after WP1 or after integration. Advice: after integration; until a lesson is homed its
events stay.

**Q5. Organisation-internal reference material.** `reference-local/` holds internal and partner
material that has no place in OCE. Advice: the owner says, by folder name, whether any is kept
elsewhere before the deletion; nothing of it is read by this work.

**Q6. Lessons that cannot be stated publicly.** Advice: a lesson private to the project goes to
the project-management repository's field notes by its pull request; a lesson resting on
genuinely sensitive material goes where the owner names.

**Q7. The claim's role.** `active-claims.schema.json` on `role`: "Open vocabulary, deliberately
not a fixed enum (the role-label ontology remains owner-gated)". The owner, 2026-12-21: "The new
schema must allow zero free text fields." Advice: a closed enum of the roles in
`.agent/sub-agents/roles.md`, which `check-singleton-per-window` needs.

**Q8. Keeping closed claims.** `collaboration-state-conventions.md` on
`closed-claims.archive.json`: "never deleted; permanent reference for `claim_id` citations". The
owner: "they need a short retention policy, they belong to a session, not to a piece of work".
Advice: retire the archive, and set the window to the end of the session plus one day for a
vanished session; a claim id cited in a permanent doc is cited with the pull request that
carried the work instead.

**Q9. Closure kinds.** `active-claims.schema.json` closure `kind`: `"explicit", "stale",
"owner_forced"`, with a required `summary`. The owner: "work is never considered complete or
safe until it is in at least a draft PR". Advice: as §10, closure records how the session ended
and the derived state of work, never completion.

## 10. Separately: heartbeats and claims that belong to a session

The owner, point 3: they "need to be using, with a strict, enforced schema, and they need a short
retention policy, they belong to a session, not to a piece of work". This is a separate delivery;
here is a sketch only.

**Where OCE stands** (`agent-tools/src/collaboration-state/schemas/`, read 2026-12-21):

- A heartbeat is a comms event of kind `lifecycle` tagged `heartbeat`. Its schema is strict in
  shape (`additionalProperties: false`), but `title` and `body` are free strings with no maximum
  (`body` is `minLength: 1` only); the body carries "active; claim=...; intent=...; branch=...;
  cycle=<free text>". Its retention is the 48-hour class window, then ADR-199's route.
- A claim keys on `thread`, "Slug of the thread this claim is on", that is a piece of work; its
  agent identity carries a session prefix but the claim is not owned by a session. `intent`,
  optional `notes`, and on closure `summary` and `evidence` are free text, unbounded.
- Closed claims are kept forever: `collaboration-state-conventions.md` gives
  `closed-claims.archive.json` "never deleted; permanent reference for `claim_id` citations".
- The free-text fields are where the substance found in §3 leaked in.

- The commit-queue intent (`commit-queue-intent.schema.json`) carries `commit_subject` and
  `notes`, both free text.
- The watcher heartbeat and presence files (`watcher-heartbeat.ts`, `watcher-presence.ts`) have
  no schema file among the six in `schemas/`.

**The owner's requirements** (2026-12-21, after the heartbeats-and-claims check), fixed for this
work: "The new schema must allow zero free text fields. None of those files should contain
descriptions of work, only state. Work can be uncommiteed, committed but not pushed, pushed but
not in a PR, in a draft PR, in an open PR -- no other states are allowed, and work is never
considered complete or safe until it is in at least a draft PR." With point 3: strict and
enforced, short retention, owned by a session.

**The shape.** Every field is an id, an enum, a number, a boolean, a timestamp, or a reference
validated by pattern (a branch name, a repository-relative path or glob, a pull request number,
a commit id). The state of work is one closed enum, in this order and no other:
`uncommitted`, `committed-not-pushed`, `pushed-no-pr`, `draft-pr`, `open-pr`. No member means
complete, done, closed or safe. Every record carries the session's identity id (PDR-076a's UUID)
as its required owner key.

| Today's free-text field | Becomes |
| --- | --- |
| comms heartbeat `title` | removed; heartbeats leave the comms stream for a session-state record |
| comms heartbeat `body` ("active; claim=...; intent=...; branch=...; cycle=...") | `session_id`, `claim_ids[]`, `branch` (pattern), `work_state` (enum, derived), `at` |
| claim `thread` | removed; a claim belongs to its session (`session_id`, required) |
| claim `intent` | removed; replaced by `branch` (pattern) and `areas` (typed paths and globs, as today) |
| claim `notes` | removed |
| claim `role` (open vocabulary) | a closed enum (§9, Q7) |
| closure `summary` | removed |
| closure `evidence` (refs with text) | `work_state` at close plus `pr_number` and `head_commit` where they exist |
| closure `kind` (`explicit`, `stale`, `owner_forced`) | `ended_by`: `session-end`, `stale`, `owner` |
| commit-queue `commit_subject`, `notes` | removed; the queue holds the staged bundle's fingerprint and paths only |

**State derived, not asserted.** `work_state` is computed by the tool from git and GitHub at the
moment of writing (`compute-dont-hope`; `validators-must-recompute-not-just-record`): uncommitted
changes in the worktree; commits ahead of the branch's remote; the branch on the remote with no
pull request; a draft pull request; an open pull request. An agent passes no state argument.

**A session that ends below a draft pull request.** Closure records the derived `work_state`.
When it is `uncommitted`, `committed-not-pushed` or `pushed-no-pr`, the closing command refuses
to close as ended, records `ended_by: session-end` with that state, and the session's
checkpoint reports the branch to its caller as not safe; `start-right` and the Director's sweep
list every such record as work to carry to at least a draft pull request. Nothing records the
work as complete.

**Retention.** A claim and a heartbeat are deleted when their session ends, or at a short window
after their last refresh when the session vanished, except a record whose derived state is
below a draft pull request, which is kept until a later derivation reads `draft-pr` or above
and is then deleted. The closed-claims archive is retired. The window's length is the owner's
(§9, Q8). With no text in them, these records hold nothing to extract, so ADR-199's extraction route
does not apply to them.

**Enforced.** JSON Schemas with `additionalProperties: false` and no `string` field without a
`pattern` or `format`; the CLI writers refuse anything else (`state-io-write-validators.ts`) and
`validate-collaboration-state` refuses it in the gate, including a test that walks each schema
and fails on any unpatterned string.

**Where a session's knowledge goes instead.** What a session learns goes to the field notes as
it happens (`field-notes-always-active`); what another seat must know now goes as a comms event
or a direct message; what work remains is a pull request (draft at least) and its description.

**What this touches in OCE today** (paths in this tree):

- `agent-tools/src/collaboration-state/schemas/comms-event.schema.json`,
  `active-claims.schema.json`, `closed-claims.schema.json`, `commit-queue-intent.schema.json`;
  a new schema for the session-state heartbeat and the watcher files
- `agent-tools/src/collaboration-state/`: `claims.ts`, `cli-claim-commands.ts`,
  `cli-claim-handoff-commands.ts`, `claim-reports.ts`, `claims-open-watcher-gate.ts`,
  `cli-argv-parse.ts`, `comms-heartbeat-body.ts`, `comms-heartbeat-cli.ts`,
  `watcher-heartbeat.ts`, `watcher-presence.ts`, `commit-queue-store.ts`,
  `state-io-write-validators.ts`, `state-schemas.ts`
- `agent-tools/src/validators/collaboration-state/`, `agent-tools/src/validators/claim-freshness/`
- rules: `liveness-heartbeat-cron.md`, `register-active-areas-at-session-open.md`,
  `check-singleton-per-window.md`, `comms-all-channels-watcher.md`,
  `use-monitor-for-event-driven-wake.md`, `respect-active-agent-claims.md`
- skills: `start-right/references/claims-and-identity.md`,
  `start-right/references/team-bootstrap.md`, `change-custody/commit/references/primary-queue.md`,
  the `checkpoint` close, `graduate/references/steps-7c-7d.md`
- texts: `.agent/memory/operational/collaboration-state-conventions.md`, `.agent/state/README.md`,
  ADR-199, PDR-094, PDR-078 (liveness heartbeat), ADR-186 (heartbeat substrate)

Main heads this way in part: #467 and #462 settle retention of local state events by extraction
and the archive bound, but keep heartbeats as comms events and say nothing of free text,
sessions or the state of work. No merged work on main, and none of the four open pull requests
on the Engraph fork (#463 to #466, listed 2026-12-21), makes these records text-free or
session-owned.

**Smallest work plan**: one delivery node, two pull requests: the schemas, writers and gate
(red-first), then the texts and rules in one change.

## 11. Premises (for the premise review)

1. The graduation pass of 2026-12-12 and 2026-12-13 swept the earlier checkout's comms stream as
   its thread record says; WP4 tests this rather than assumes it.
2. Text that never left the earlier checkout is the only place its unhomed lessons can be; the
   tracked tree of that checkout reached OCE by its own branches, handled separately.
3. A distinct free-text value carries the same lesson wherever it repeats, so reading distinct
   values loses nothing.
4. The medium tier can tell a lesson from a record of work when it only points and a strong-tier
   writer reads the source; WP3's hand sample tests this.
5. A JSON file with a zod gate is how OCE holds typed data today.
6. Making the file empty-refusing forces its deletion without a clock.
