# Extracting the lessons in two checkouts' local state: the design

Status: sketch, written 2026-12-21 on a branch cut from `origin/main` at `7f72ff5db`
(2026-12-21T11:56:19Z), so it is built on PDR-094 v6 and ADR-199 §"Retention of local state
events" as they stand after pull requests #462 and #467. Its premise, work and direction
reviews are dispositioned in §12. The owner read it and ruled on 2026-12-21: §7's order says
which three steps he approved and what waits on his decision, and §10 holds what is still his.
The work plans it orders are the delivery nodes named in §7.

## 1. The job, and who gains

The earlier checkout of OCE on the owner's laptop is to be deleted once its git-ignored state
has given up its lessons and no work of it is left below a draft pull request. The seat checkout
holds a smaller amount of the same kind of state. The job is to discover, assess, identify and
extract the lessons in both into strict-schema files in OCE's version control. Homing the lessons
in the Practice or in OCE (integration) is a separate process; this work hands it those files
and stops.

- **The integration process** gains every lesson stated whole, with its evidence and its
  provenance checked when it is written, in a stated shape, readable after the sources are gone.
- **The owner** gains a checkout that can be deleted with no work and no lesson lost, and a
  record that says so by what was read.

## 2. What stands, and what this design builds on

- **The earlier checkout's state is unassessed.** The owner, 2026-12-21: it "holds state that
  has not been assessed yet". The record agrees. The graduation pass of 2026-12-12 and
  2026-12-13 (`.agent/memory/operational/threads/continuity-memory-and-knowledge-flow.next-session.md`,
  piece 4) moved all 5,525 live events into that checkout's archive behind the provenance check;
  "swept through 2026-12-03T18:44:17.986Z" there is the archive-move watermark, not a reading.
  The same record: 1,395 of the 1,800 non-heartbeat events after 2026-09-25T11:17:35Z were
  "bundled for mappers"; the events before it were swept through analyst outputs; and those of
  2026-09-25 to 2026-10-03 "have been read first-hand by no seat". The owner had asked on
  2026-12-12 to "Include the whole comms stream" and chose a first-hand reading.
- **Earlier "homed" verdicts have a measured error.** In
  `.agent/memory/operational/threads/paused/estate-coordination.next-session.md`: an independent
  check of thirty "homed" verdicts "confirmed 27 and found 3 covered by a principle only"; a
  seeded re-probe of thirty more: "28 confirmed, one confirmed under a wider phrase, one wrong in
  its named home"; and "348 obligations in live tracked records are unread". So an earlier
  verdict is a pointer to where to look, never a disposition: about one in ten "homed" verdicts
  did not hold as stated.
- **Earlier passes left residue lists.** The working folders of the passes of 2026-07-31,
  2026-09-25, 2026-10-01 and 2026-09-06 hold outputs as well as inputs: for example
  the 2026-10-01 pass's `homed/unhomed-dispositions.md` has a "Still to
  write" list of five items and twenty-seven items "To the frictions audit". A merged pull
  request is not evidence that a pass's residue was homed. These folders are read first (§7, N2).
- **The graduate skill is the method.** Its `dedicated-knowledge-curation` mode is the mode of
  this work. The steps that apply: step 3 (sweep ephemeral surfaces), step 3a (the sample
  composition and the provenance gate), steps 4 and 5 (experience and pattern audit), step 7a's
  ADR-shaped and PDR-shaped scan, step 7's local-facts rule ("would the sentence be true, and
  useful, for someone who cloned the repository into another organisation"), and from
  `references/buffers.md` the verdict vocabulary (homed, superseded, tracked, released, unhomed,
  private, check), the doctrine-path probe with its known-positive control term, and the PDR-098
  recurrence check.
- **Where this work stops inside the skill.** After the verdict of each item and before the
  homing act: step 7b's "create the permanent doc entry first" and the buffer protocol's
  `graduated` disposition are the integration process's (§8, N6).
- **Two departures from `buffers.md`, made at the owner's word.** The skill says "Do not create
  new drainable-buffer child files" and "do not write these dispositions into a durable ledger";
  a discovery set is immutable with its drain state in the owning plan. This work creates a
  mutable intake in version control and records a verdict (`home_today`) per lesson, because the
  owner asked for it: "I would like the lessons extracted into a strict schema file, but not
  integrated into permanent homes yet ... That file will be strictly temporary, but also in
  version control in OCE." The departure holds for these files only.
- **Retention.** ADR-199's rule (an extracted event is deleted, an unextracted one archived, the
  archive bounded at 30,000 events with nothing under three months deleted) is the rule for a
  working checkout. For the earlier checkout the owner has ruled otherwise: "we process them,
  then we delete the checkout", so the three-month floor does not hold for it. If the override is
  to hold for any retired checkout, ADR-199's text needs its own change.
- **Fleets** follow `.agent/rules/fleet-design-review-before-expensive-fleets.md`, including its
  pricing model (a leg's context times its turns) and the top-tier writer who opens every source.
- **Work states.** Work is in one of five states: uncommitted; committed but not pushed; pushed
  but not in a pull request; in a draft pull request; in an open pull request. Nothing is called
  done or safe below a draft pull request. A work plan here is done when its pull request merges.

## 3. Scope: every kind of state, read or dropped

Counts are this design's recounts of 2026-12-21 unless marked as another agent's. Every drop
reason is checked against the folder's contents by the inventory step of the node that meets it
(it lists the folder and opens the head of a spread of files), and the run record says what was
opened.

### Read for lessons

| Kind | Where | Size | Node |
| --- | --- | --- | --- |
| Residue lists and outputs of earlier passes (unhomed, still-to-write, owed, open registers, frictions-audit lists, dispositions, landing plans, rulings, syntheses, defects audits, carries) | earlier: the three `comms-analysis-*` folders and the 2026-09-06 consolidation folder in `reference-local/` | 74 files by name match, 2.2 MB; the inventory finds the rest by reading heads | N2 |
| Seat comms events, closed claims, pre-compact `custom_instructions`, worktree outputs | seat | 8 events, 5 claims, 1 observations file, listed at pickup | N1 |
| State files: drafts, conversations, escalations, owner-jobs, review-rebudgets, cross-worktree-work-state; archived handoffs, conversations, sidebars | earlier | 43 KB plus 22 archived files | N3 |
| Handoff records | earlier, `handoffs/` | 380 files, 3.8 MB | N3, by the fleet of §7 |
| Agent-written `reference-local/` files (the Director's working folder, usage-insight reports, three upstream-RFC notes, the next-session note, the identity-anchor note) | earlier | about 290 KB | N3 |
| Prose in loose worktree and `tmp/` files | earlier | 20 `.md` and others, listed at pickup | N3 |
| Heartbeat bodies; claim intents, closure summaries, notes; commit-queue notes | earlier | 710, 1,995, 1,958, 6 and 378 (the last another agent's count) distinct values; 760 K chars before the queue notes | N4 |
| Narrative and directed comms events | earlier, `comms-archive/` | 5,312 events, 6.4 M chars of body | N5, by the fleet of §7 |

### Read for unlanded work, not for lessons

Every branch, stash and worktree of the earlier checkout, every `.diff` and patch file in its
state and worktrees, and every free-text value any node meets that says work was left
uncommitted, unpushed or with pointers living only on untracked records (two claim intents say
so; one closure summary warns of complete but uncommitted work). These go to N0 and to the
pre-deletion check, never to the lessons files.

### Dropped unread, with the reason

- **Watcher seen-files and watcher heartbeat files** (`comms-seen/`): event-id lists and liveness
  stamps, no free text (another agent's check of all 724).
- **Skill-use records** (`.agent/skills/**/logs/use.jsonl`): fields `at`, `session`, `platform`,
  `by`, `how`, `skill`, `authoring`; no text.
- **Plan-skill eval traces**: transcripts of fixed eval cases, judged by tracked results.
- **`shared-comms-log.md`**: rendered from the events, which are read.
- **Pure inputs of earlier passes** (rendered windows and bundles of events, partitions,
  chunk files, build scripts): copies of sources read directly. N2's inventory confirms each by
  its head before the drop.
- **Cloned repositories** in `reference-local/repos/` (526 files): other repositories' code.
- **Organisation-internal and partner reference material** in `reference-local/`: not agent work;
  must not enter a public repository, and is not read by this work. Non-public organisation
  information has its home in the owner's private notes repository, and nothing is copied from
  `reference-local/` by this work. The pre-deletion check lists the folder names for the owner, so
  that the deletion is made with them in view (§8).
- **Runtime logs and data**: the HTTP app's `.logs/` (1,390 files), bulk downloads, `.log`,
  `.out`, `.err` and commit-message drafts in `tmp/` and the worktrees.
- **Secrets**: `.env.local` files and a credentials file in `.agent/state/`. Never opened.
- **Active-claims and commit-queue shells**: identity and state; their free text is N4's.

## 4. The lessons files

### Tooling: first, do we need it?

The owner, 2026-12-21: "I want the lesson file's tooling to be kept to an absolute minimum, and
to start with the question "do we need tooling here?"". So the node `local-state-lessons-tooling`
starts with that question and builds only what a named failure requires.

The default: the lessons are data files in the shape stated below, checked by what OCE already
has (prettier, the `machine-local-paths` validator, the secret scan and gitleaks) and by the
writer's and the privacy reader's reading (§6). Each piece of bespoke tooling this design names
(a zod schema with its validator, an append script, the write-time recomputing checks, wiring
into `repo-validators:check`, the runs files of §7, the program checks of the privacy screen in
§6) is kept only with one line saying what goes wrong without it and why an existing check or the
writer's and reviewer's reading does not cover it; otherwise it is removed from this design and
from the nodes. The answer, piece by piece, is the tooling node's, written into that node by its
own pull request. Until then every piece named below is a candidate under this rule, not a
decision. Whatever is built, the schema itself is structured data (the owner, 2026-12-21: "all
schemas and ontologies must be structured data"), its form settled at the tooling's go.

### Format and place

- data: one shard per node, `.agent/memory/operational/local-state-lessons/<shard>.json`, shards
  `n1`, `n2`, `n3`, `n4`, `n5`, so the nodes can run at once;
- candidate tooling, subject to the tooling node's answer: a schema, validator and append script
  under `agent-tools/src/validators/local-state-lessons/`, run as `validate-local-state-lessons`
  in `repo-validators:check` (the pattern of `validators/family-conformance/`, which is how OCE
  holds typed data files today).

Overlap rule: each source locator belongs to one shard. N1's inventory script records the
locators of its sample, and every later inventory script excludes recorded locators. The same
lesson met in two shards is written in each with its own evidence; merging them is the
integration process's first step, and it may cite both.

Premise, stated so the owner can correct it: the owner's "The new schema must allow zero free
text fields" is read as covering the session-state records of §9 (heartbeats, claims, watcher
files), not these lessons files, whose purpose is to carry a lesson's statement and its quotes as
text.

### Fields

The shape and its enums below are provisional. Whether a program holds them is the tooling
node's answer; the node `local-state-lessons-sample`, after the sample is read, locks the enums
to what the sample needed.

```text
{ schema_version: "1.0.0",
  shard: "n1" | "n2" | "n3" | "n4" | "n5",
  lessons: [                                      // min 1: an empty shard is deleted
    { id: "LSL-<shard>-<4 digits>",               // assigned when written, next in the shard
      statement: string,                          // 40..2000 chars; stands without its locators
      kind: "rule" | "pattern" | "practice-decision" | "architecture-decision"
          | "tool-behaviour" | "owner-ruling" | "workspace-gotcha",
      evidence: [                                 // min 1
        { checkout: "earlier" | "seat",
          source_kind: "comms-event" | "heartbeat" | "claim-intent" | "claim-summary"
                     | "claim-notes" | "queue-notes" | "handoff" | "state-file"
                     | "pass-output" | "reference-local" | "worktree-file" | "pre-compact",
          locator: string,                        // event id, claim id or checkout-relative path
          origin: string,                         // the session or claim id that wrote it
          observed_at: ISO-8601 datetime,
          observed_at_from: "created_at" | "claimed_at" | "closed_at" | "in-text"
                          | "file-mtime",
          text: { quote: string }                 // <= 400 chars, verbatim
              | { paraphrase: string } } ],       // marked as such, when a quote fails the screen
      basis: "observation" | "recurrence" | "owner-ruling" | "validated",
      home_today:
          { status: "unhomed", probe: string }    // the probe terms and the control term
        | { status: "partial", paths: [string], gap: string }
        | { status: "recurred-despite-home", paths: [string] },
      destination: { class: "practice" | "oce",
                     candidates: [ { exists: path } | { new_under: directory } ] } } ] }
```

### What must hold, and the candidate checks

What must hold of every lesson, whoever or whatever checks it: each quote is verbatim from its
source and `observed_at` matches the source's own field, checked while the source still exists,
because neither can be recomputed after the sources are deleted or in CI; every `home_today` path
and `exists` candidate exists, and every `new_under` directory exists; no lesson repeats another
in any shard by quote or statement; `basis: "observation"` has exactly one evidence item and
`"recurrence"` at least two whose `origin` values differ; ids are unique across shards. The
writer checks these as it writes, and the privacy reader of §6 reads every lesson.

The candidate programs that would check them, each kept or removed by the rule above:

- **An append script** that, at write time, reads each locator, checks a quote is a substring of
  the source bytes and `observed_at` against the source's field, checks the paths, assigns the
  id, and refuses a normalised duplicate (case, whitespace and punctuation folded). Each check it
  keeps is stated as a red-first test.
- **A validator in the gate**, checking shape only so it cannot fail an unrelated pull request:
  the closed fields, unique ids, `basis` against evidence, and the privacy patterns of §6 over
  every string, the locator included.

`destination.class` is advice: `practice` where the lesson would hold in another
  Practice-bearing repository (the PDR adopter test of step 7a), `oce` where it is about this
  repository's product or engineering.

### Temporariness

A shard is drained by removal. The integration process removes a lesson in the pull request
that lands its home, or removes it as rejected in a pull request whose description gives the
reason. An emptied shard is deleted, and the pull request that empties the last shard also
deletes the folder and whatever tooling the tooling node kept. The
integration node (N6) carries that as its last acceptance criterion and depends on the last
extraction node, so integration is ordered after extraction. N6 is owned by the separate
integration process; it is written here as its sketch so that the removal has an owner from the
start.

## 5. The process: discover, assess, identify, extract

1. **Discover**: the node's inventory script lists its items with sizes and excludes recorded
   locators; it opens the head of a spread of each dropped folder to confirm the drop reason.
2. **Assess**: read the item whole; decide whether it states a lesson, as against a record of
   work, lane state or history, telling apart the three kinds below. An item that describes work
   left below a draft pull request goes to N0's list, not here.
3. **Identify**: state the lesson for any checkout; run the `buffers.md` probe over `.agent` and
   `docs` (less buffers, archives, state, experience, reports and research), control term first;
   read the homes it points at; search the subject, not only the words; give the verdict. An
   earlier pass's verdict on the same item is a pointer, re-checked, never inherited.
4. **Extract**: for `unhomed`, partial and recurred-despite-home verdicts, screen (§6), then
   append to the shard, through whatever check the tooling node kept (§4).

### The bar: lessons, state and configuration

The bar for a lesson is the graduate skill's: a settled lesson, pattern or decision, validated by
implementation, by a later session uncorrected, or by an owner correction; not a hypothesis, a
record of work, lane state or history. Within it, three kinds are told apart (the owner,
2026-12-21: "state and config are not lessons"):

- **An applicable lesson**: something learned that changes how work is done, statable without
  the particulars of this repository's situation at a moment. Only these are extracted.
- **Repository state**: what was the case at a time, such as a branch's condition, a file's
  contents or a job's status. Not a lesson; not extracted.
- **Repository configuration**: a setting, a value, a path, a credential's location. Not a
  lesson; not extracted.

Unlanded work found in the text still goes to N0's list, whichever kind the text otherwise is.

Each node pulls `origin/main` before it starts, between batches of any run longer than one
sitting, and before it opens its pull request.

## 6. Making each lesson safe for a public repository

- Stated as true of any checkout, local facts taken out (graduate step 7).
- No person's name: the owner is "the owner", an agent is named by role; no organisation's
  internal material, no partner material, nothing private to the project-management repository,
  no home path, no secret, no address of a Claude conversation.
- A quote is kept only if it passes the same test; otherwise the evidence carries a paraphrase.
- **Checked by program, by what OCE already has**: the `machine-local-paths` validator, the
  secret scan and gitleaks. **Candidate program checks**, kept or removed by the rule of §4: a
  validator over every string including locators for absolute home paths, email addresses,
  claude.ai addresses and secret-shaped strings, and an allowlist holding `reference-local/`
  locators to the agent-written files of §3.
- **Judgement only**: whether a name is a person's, whether material is internal or a partner's,
  whether a statement is private to the project. Before each lessons pull request merges, a
  second reader on the strong tier (the `reviewer` role, briefed for privacy) reads every lesson
  for these; its verdict is recorded on the pull request.
- A lesson that cannot be stated publicly is probably at the wrong granularity (the owner,
  2026-12-21). The writer first restates it at a granularity that holds without the private
  particulars, and writes that to OCE. Only what still cannot be public goes to a small private
  lesson file in the owner's private notes repository, which the owner reviews and expects to
  rehome by adjusting the granularity; nothing in OCE refers to its entries. The private file is expected
  to be small: past a handful of entries it is a sign that the bar of §5 (lessons, state and
  configuration) is being misapplied, and the writer stops and reports to the Coordinator.

## 7. Work plans, the instrument, order and price

### The aims, and the owner's suggestion weighed

The owner asked how the large reads are handled, and suggested: "a fleet of Sonnet, with Opus
sampling and Opus checks and Opus reading any low confidence areas, and not allowing low
confidence to be a get out of jail free card to skip making judgements, and if there are still
areas of uncertainty it comes back to me". His aims are requirements: the unassessed state is
actually read; every item gets a judgement and doubt never skips one; real uncertainty comes back
to him. The mechanism is weighed here on its merits.

- **A fleet of medium-tier readers: kept.** Reading 4.1M tokens of source first-hand on the strong
  tier costs about 14 times the source there; medium-tier readers cost about 3.4 times the
  source on a cheaper tier (the pricing model below), and the strong tier is spent where it changes the answer.
- **Routing low confidence to the strong tier: kept, but it does not carry the weight.** Lessons
  are rare (8 un-homed items in 218 high-value events read first-hand on 2026-09-06, 3.7 per cent,
  recorded in `.agent/memory/active/archive/napkin-2026-09-07.md`). A reader that misses one
  will usually be confident it saw none, so the dominant failure is a confident miss, which the
  second reader and the recall measure are there to catch. The pilot tests whether the readers'
  low-confidence marks coincide with their errors against a full strong read (rule 4); if they do
  not, the strong tier reads disagreements in their place.
- **Symmetric verdicts: departed from.** A false positive costs one strong-tier read; a false
  negative is lost when the checkout is deleted. So readers are tuned for recall: they flag any
  item that might hold a lesson or unlanded work, and the strong tier judges every flag.
- **Opus sampling: kept, and sized honestly.** At a miss rate per item of a few in a thousand,
  seeing even one miss with nine-in-ten chance needs about three hundred sampled negatives per
  stratum. The design measures recall mainly against a calibration set instead (rule 5): the
  lessons earlier first-hand reads already found in the same windows, which the readers must find
  again. A smaller negative sample covers lesson kinds the calibration set lacks.
- **One reader per item: departed from.** A reader's "nothing here" is one agent's word, and
  nothing is dropped on one agent's word. Every item is read by two readers that did not see each
  other's work: two partitions offset by half a unit, so no two readers hold the same set, and two
  lenses (one reading for corrections, surprises and failures; one for rules, decisions and owner
  words), so their errors are less shared. A flag from either goes to the strong tier, and the
  share of items on which the two agree is computed by a program per stratum.
- **The single-agent rule for a consolidation.** `graduate/references/until-done.md` holds that "No
  fleet reads for a consolidation (the owner's word of 2026-10-11)". The owner's word of 2026-12-21
  sets it aside for this work's large bodies. The rows are an index: the writing seat reads every
  row and opens the source of every row it writes.
- **Item by item: departed from.** A lesson often lives in a run of events. The unit is a
  time-contiguous window of events with reply chains kept together, a whole handoff record, or a
  distinct free-text value.
- **Residue to the owner: kept, with a bar** (rule 7), so that only doubt about whether something
  is a lesson worth keeping reaches him; whether it has a home is a lookup and never does.

### The existing instrument

OCE's corpus-analysis pipeline (`agent-tools/src/corpus-analysis/`, agents `corpus-mapper`,
`corpus-reducer`, `corpus-voter`, `corpus-meta`) fits in part. Its map stage is the reader this
work needs: time-contiguous windows, a seeded partition, a throttle, a completeness verdict that
surfaces a dead window, schema-forced output with a quote and a confidence, and a budget abort in
code. Its reduce and validate stages do not fit: they cluster cross-window patterns and their
adversary is tuned against false keeps, the opposite of this work's asymmetry. Its meta stage's
recall calibration against a baseline is the model for rule 5. Its prompts are written for the
napkin corpus. So the readers are the map stage, given a lesson-and-unlanded-work prompt and a
leaf schema variant in a new pull request on the pipeline (the node `local-state-lessons-reader-variant`), and the
strong tier replaces reduce and validate.

### The design

Each fleet is a Workflow run started by the Coordinator (an Implementer starts no workflow); the
strong-tier seat that judges and writes is an Implementer the Coordinator briefs beside it.

1. **Scope.** Every narrative and directed event, every handoff record and every free-text value
   is read by the fleet; nothing is exempted on an earlier read. The events an earlier first-hand
   read covered become the calibration set of rule 5: its known lessons and its known negatives
   are what the readers are measured against. How many events that read covered is settled by N2
   only to size the calibration set.
2. **Readers, medium tier** (`sonnet` in `.agent/sub-agents/capabilities.json`), the map stage's
   `corpus-mapper` definition: Read only, at most 16 turns, one unit of at most 50 KB (the Read
   tool refuses a file over 25,000 tokens, and this material runs at about 2.6 bytes a token),
   four in flight with the map stage's jitter. A handoff record over 50 KB is cut by a program on
   heading boundaries into units of its own. Two partitions offset by half a unit and two lenses,
   as above. A capped or null return is a failed return. The prompt carries only the bar of §5
   with its three kinds (an applicable lesson is flagged; repository state and configuration are
   not lessons), the definition of unlanded work, the instruction to flag generously, and the row
   shape.
3. **A judgement on every item.** One row per event, record or value:
   `item_id<TAB>flag<TAB>kind<TAB>confidence<TAB>evidence`, `flag` `yes` or `no`, `kind` `lesson`,
   `unlanded-work` or `none`, `confidence` `high`, `medium` or `low`, `evidence` the place and a
   few confirming words for a flag (the reader points; a program copies the passage from the saved
   unit) and a one-line reason otherwise. No abstain, no unsure verdict, no skipped item; a unit
   the reader cannot read returns `unreadable` and nothing else. The join script checks every item
   of the unit has exactly one row, every id is the unit's, and every pointer's words are found in
   its item; it copies passages and assigns nothing. A failed return re-runs the unit once on the
   medium tier; a second failure sends the unit to the strong tier, read whole.
4. **Pilot, before scale.** Per body (comms, handoffs, free text), two units read by the readers
   and read whole by the strong tier, chosen to hold lessons already known from N2's calibration set (known
   answers, not controls written by the designer). Measured: each lens's recall, the union's
   recall, the two readers' agreement share, and whether `low` marks coincide with the readers'
   errors. Go when the union's recall is at least nine in ten and every return is valid. If fewer
   than half of the errors carry `low`, routing by confidence is dropped and the strong tier's
   low-confidence reading is spent on disagreements instead. The agreement share below which a
   stratum goes to the strong tier (rule 5) is written from the pilot before the run. A second
   failed pilot goes to the owner. The pilot's measured legs reset every figure below.
5. **Recall, measured.** Calibration set: every event an earlier first-hand read or N2 ties to a
   lesson, which the readers must flag, and every event that read judged to hold none, which
   measures the readers' false flags. Recall per stratum and the two readers'
   agreement share are computed by a program and recorded; a stratum below nine in ten recall, or
   below the agreement share set from the pilot, is read on the strong tier. Beside the calibration set,
   a seeded sample (named seed, drawn by program) of 100 items per comms and free-text stratum and
   60 handoff records that neither reader flagged is read first-hand, its pass mark written before
   the draw: no miss. Any miss re-reads its unit on the strong tier and draws a further sample of that stratum's own
   size (100, or 60 for handoff records).
6. **Strong tier** (`opus`): judges every flagged item first-hand (the probe for an existing home,
   the privacy screen's judgement parts, the statement standing without its locator); reads every
   `low` item; reads the samples of rule 5; sends `unlanded-work` to N0's list.
7. **Residue to the owner.** Only an item whose question is whether it is a lesson worth keeping,
   and which the strong reader still judges at low confidence after reading it whole, with the
   reason. Whether it has a home is settled by the probe and never reaches him. It is shown in the
   session, never in OCE: the passage, the reader's flag, the strong reader's reading and reason,
   and one question. Expected: a few dozen at most. Past fifty, the strong seat stops and the
   Coordinator brings the owner the commonest reason, because the bar is then unclear, and the
   bar is restated before the work goes on.
8. **Controls.** One shard per body, so the fleets run at once; the budget enforced in the script;
   the writer pulls `origin/main` between write batches; the fleet rule's design review, started by
   the Coordinator, after the pilots and before the owner prices the run; the run records as
   below.

### Pricing model

Every figure below is a model. The pilots' measured legs replace it before the owner is asked for
the fleet price, and the design review reads the measured figures, not these.

The unit: the model counts a seat's whole context at full weight on every turn. What a run is
actually charged depends on how repeated context is charged (cached input, for example) and on
each tier's price, which this plan does not hold. So the figures are tripwires in the fleet
rule's unit, not a cost. The pilots record both the rule's unit and the tokens the harness reports
as actually used, by kind where it reports kinds.

- **The rule's model.** A leg costs (unit + rules) × turns, plus each tool result × the turns
  after it.
- **Bytes to tokens.** About 2.6 bytes a token: measured on 2026-12-21 on one handoff record of
  the earlier checkout, 89,041 bytes that the Read tool counted as 34,579 tokens. One file is a
  thin measure; the pilot measures the units it builds.
- **A reader leg, worked.** A unit of at most 50 KB is about 19k tokens; the prompt and row shape
  about 8k. Turn 1 holds the prompt (8k), turn 2 the prompt and the unit (27k), turn 3 the answer
  (29k): about 64k, so about 3.4 times its source. At the 16-turn cap a leg cannot pass about
  0.46M. Units of 50 KB, against the rule's about 8k tokens, are chosen because the prompt is paid
  once per leg and reply chains stay together: at 8k units the same leg is 8k + 16k + 18k = 42k,
  about 5.3 times its source, so the readers' share would be about 22M a pass, not 14M. The cost
  is attention over a longer unit; the pilot measures recall at this size, and if the union's
  recall falls below nine in ten the units are halved.
- **A strong-tier leg, worked.** Flagged passages, low-confidence items or sampled items in a unit
  of about 8k tokens, with about 10k of rules (the graduate bar, the schema, the screen). Five
  turns (read, three probe turns each adding about 2k of results, the answer): 18k + 20k + 22k +
  24k + 26k, about 110k, so about 14 times its source. The first-hand nodes are priced on the same
  leg. Such a leg is dominated by carried context; the pilot compares it with short legs that
  each start a fresh context on one file or one small group of files and return rows, and the
  cheaper of the two that holds recall is used.
- **Source.** Comms about 6.4 MB, about 2.5M tokens; handoff prose about 1.3M; free text about
  0.32M: 4.1M.
- **Strata and items.** Comms: two strata, narrative (3,729 events, about 440 tokens each) and
  directed (1,583, about 530). Free text: four strata, heartbeat bodies (710), claim intents
  (1,995), closure summaries (1,958) and commit-queue notes, about 65 tokens a value. Handoff
  records: one stratum, 380, about 3,400 tokens each. Pilots: two units of about 19k tokens per
  body, six in all, 114k of source. Negative samples: 100 per comms and free-text stratum and 60
  handoff records (recommended, about 0.33M of source); 300 per stratum and all 380 handoff
  records (the suggestion, about 1.67M).
- **Tripwires.** Raw / doubled; the doubled figure is the tripwire, and a first leg costing more
  than one and a half times its estimate per item starts a step back by the lead. The budget in
  the script stops the run.

### First-hand nodes

| Node | What | Who | Raw / doubled |
| --- | --- | --- | --- |
| N0 `earlier-checkout-unlanded-work` | derive the state of every branch, stash, worktree and diff from git and GitHub; carry each below a draft pull request to one on the Engraph fork, or name it to the owner | Implementer, strong | 60k / 120k, then each pull request by count |
| N1 `local-state-lessons-tooling` | the question "do we need tooling here?"; only the tooling a named failure requires (§4) | Implementer, strong | 150k / 300k |
| N2 `local-state-lessons-earlier-pass-residue` | approved part: a measured read of the unhomed and still-to-write lists only; the rest, waiting on the owner: earlier pass folders opened (among them the 2026-10-01 mapper outputs), outputs and the other residue lists read whole, 30 earlier "homed" verdicts re-probed, the calibration set built | Implementer, strong | approved part within the cap of Order; whole node 11.9M / 23.8M |
| N1 `local-state-lessons-sample` | seat state; three earlier handoffs; 100 distinct claim texts; enums locked | Implementer, strong | 1.2M / 2.3M |
| `local-state-lessons-reader-variant` | the map stage's lesson prompt and leaf variant; not approved and not to be started: the answer to the tooling question found it not needed | Implementer, strong | 150k / 300k |
| N3 small bodies | state files, agent-written reference files, worktree prose | Implementer, strong | 2.2M / 4.4M |
| Fleet design review | the rule's adversarial review | Coordinator | 0.4M / 0.8M |
| Pre-deletion check | §8 | Implementer, strong | 40k / 80k |
| N7 `session-state-records-text-free` | §9 | Implementer, strong | 300k / 600k for the records; the role ontology and the schemas' re-homing not re-priced |
| N6 `local-state-lessons-integration` | the integration process's sketch | that process | not priced here |

First-hand total: about 16.4M raw, 32.8M doubled.

### The fleets: the suggestion as stated beside the recommended design

| Part | The suggestion as stated: one reader an item, symmetric verdicts, Opus samples, checks lessons, reads low confidence | Recommended: two offset readers with two lenses on windows, recall-tuned flags, Opus judges every flag, recall against a calibration set |
| --- | --- | --- |
| Readers (`sonnet`) | 4.1M × 3.4: 14.0M / 28.0M | two readers: 28.0M / 56.0M |
| Pilots (strong reading 114k × 14 = 1.6M; reader legs 6 × 64k = 0.4M a reader) | 2.0M / 4.0M (1.6M strong, 0.4M medium) | 2.4M / 4.8M (1.6M strong, 0.8M medium) |
| Strong reads of positives or flags | lessons only, about a tenth: 0.41M × 14 = 5.8M / 11.6M | every flag of either reader, about three tenths of comms and free text and nine twentieths of handoffs: (2.82M × 0.3 + 1.3M × 0.45) × 14 = 20.0M / 40.0M |
| Strong reads of low confidence | about a tenth: 0.41M × 14 = 5.8M / 11.6M | the same, or disagreements in their place: 5.8M / 11.6M |
| Strong sampling of negatives, sized to see a miss | about 300 per stratum (all handoffs, being fewer): 1.67M × 14 = 23.4M / 46.8M | the calibration set and 100 per stratum, 60 handoffs: 0.33M × 14 = 4.6M / 9.2M |
| Fleet total | 51.0M / 102.0M | 60.8M / 121.6M |

Whole plan with the first-hand nodes: the suggestion as stated about 67.4M raw, 134.8M doubled; the
recommended design about 77.2M raw, 154.4M doubled. Of the recommended fleet, about 28.8M is on the
medium tier and 32.0M on the strong tier. One first-hand strong reading of the fleet bodies would be
about 58M, all of it on the strong tier. Re-reads under rules 3 and 5 come on top, priced from the
measured leg when they fire.

Recommendation: the recommended design, at about 10M tokens more than the suggestion as stated. It
keeps the owner's fleet, his strong-tier sampling, checks and low-confidence reads, and his
residue, and adds what this job needs where the evidence points: a second, independent reading of
every item, because a confident miss by one reader is the dominant failure and cannot be recovered
after deletion; readers flagging for recall with the strong tier judging every flag, because a
false positive costs one read and a false negative is lost; windows, because lessons span events;
and recall measured against a calibration set, because sampling negatives alone at this base rate
costs more and measures less. If the pilot shows one lens finds every lesson the other does, the
second reader is dropped and the fleet falls to about 46.4M.

### Order

The nodes' `depends_on` say the same.

**Approved.** The owner approved three steps on 2026-12-21, capped at about 2M tokens in all:
the check for unlanded work in the earlier checkout (N0); the lessons files' tooling
(`local-state-lessons-tooling`, starting from its question of §4); and a measured read of only
the earlier passes' unhomed and still-to-write lists (the approved part of N2), which records its
tokens per file read. `local-state-lessons-reader-variant` is not approved and is not to be
started: the answer to the tooling question found it not needed.

**The owner's later decision.** Everything else in this order: the rest of N2's residue read, the
sample, N3's small bodies, the pilots, the fleets, the pre-deletion check and N7. He decides it
after the three approved steps report their measured costs, and every figure in this section is
then priced from those measured legs.

1. Approved: N0 and N1 tooling at once: losing work is worse than losing a lesson, and the
   tooling gates everything after it.
2. N2. Approved: the measured read of its unhomed and still-to-write lists. At the owner's later
   decision: the rest of it (its residue files are 74 by name today and about 2.2 MB of its
   source). The sample waits on N2.
3. The N1 sample. It is read by the Coordinator and the owner. Go/no-go, fixed now: the fleets go unless the owner stops them on
   that reading, or more than one in five sample lessons needed a value outside the provisional
   enums, in which case the schema is revised in the sample node first.
4. N3, N4 and N5 start: N3's small bodies first-hand; for the fleets, the pilots, then the fleet
   design review (rule 8), then the owner's price (§10, Q1).
5. The three fleets (N3's handoffs, N4, N5) at once, each on its own shard.
6. The pre-deletion check (§8).
7. N6 (owned by the integration process) after the last extraction node; N7 independently.

### Records of the runs

The runs files are among the candidate tooling of §4, kept or removed by its rule; where the
tooling node removes them, a node's `repo-safe` proof that names its runs file is carried in its
pull request's description instead. As designed, what holds no private text lands in OCE with
each node's pull request, in
`.agent/reports/agentic-engineering/local-state-lessons-runs/<node>.json`: the inventory as
locator ids and content hashes, the coverage table of ids with verdict codes and drop reasons, the
counts, the recall and agreement figures, the tokens per leg, and each script's pass line. These
are the nodes' `repo-safe` proofs. The fleets' returns, the joins, the samples and every passage
quote private text and go on a branch of the project-management repository, never OCE; no
acceptance criterion rests on them alone. N6 deletes the runs folder with the shards.

## 8. Before the earlier checkout is deleted

The deletion is the owner's act. The pre-deletion check, by an Implementer, confirms:

1. N1 to N5 merged, and every widening slice they started merged;
2. N0's derivation, run again at that moment from git and GitHub, finds no work of the earlier
   checkout uncommitted, committed but not pushed, or pushed but not in a pull request; the 25
   local commits are in draft pull requests on the Engraph fork; the separate stash check's
   result is recorded; every unlanded-work item the nodes met is in a draft pull request or named
   to the owner;
3. every kind in §3 has its end, and each drop reason's contents check is in its node's record;
4. the provenance check over the earlier checkout's events against `origin/main` at that moment
   reads 0 violations;
5. no worktree, watcher or claim of the earlier checkout is live;
6. the owner's answers in §10 are carried out;
7. N6 exists, with the shards' paths, whatever tooling the tooling node kept, and this design;
8. the folder names of the organisation-internal and partner material in `reference-local/` are
   listed for the owner, unread, so that the deletion is made with them in view.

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
"never deleted". The free-text fields are where the substance found in §3 leaked in.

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

## 10. Questions that are the owner's

**Q1. The spend after the three approved steps.** Approved on 2026-12-21: the three steps of §7's
order (N0; the lessons files' tooling; the measured read of the earlier
passes' unhomed and still-to-write lists), capped at about 2M tokens in all. Open, and his once
those three report their measured costs: the rest of N2, the sample, N3's small bodies, the
pilots, the fleets and N7, and which fleet design. Read: §7, the suggestion as stated priced
beside the recommended design, both modelled: about 67.4M tokens raw (134.8M doubled) against
77.2M (154.4M). One first-hand strong reading of the fleet bodies would be about 58M, all on the
strong tier, against the recommended fleet's 32.0M strong and 28.8M medium; it is one reading,
not two. Advice: the recommended design, priced from the measured legs, which replace every
modelled figure first.

## 11. Premises (for the premise review)

1. The earlier checkout's comms stream and handoff records are unassessed (§2).
2. An earlier pass's verdict is a pointer with a measured error of about one in ten, not a
   disposition.
3. Text that never left the earlier checkout is the only place its unhomed lessons can be; its
   tracked tree reached OCE by its own branches, handled separately.
4. A distinct free-text value carries the same lesson wherever it repeats.
5. Lessons are rare (8 un-homed items in 218 high-value events read first-hand on 2026-09-06,
   `.agent/memory/active/archive/napkin-2026-09-07.md`) and a reader's misses are
   mostly confident, so recall is measured against lessons already known in the same windows, with
   a sample of unflagged items beside it.
6. "Zero free text fields" covers the session-state records, not the lessons files (§4).
7. A JSON file with a zod gate is how OCE holds typed data today; whether these temporary files
   need one is the tooling node's question (§4).

## 12. Review dispositions

The premise, direction and work reviews of 2026-12-21 (all FIX), with the Coordinator's rulings.

| Finding | Disposition |
| --- | --- |
| A1 "already swept" unsupported | mended: §2, §11 premise 1; the stream is planned as unassessed |
| A2 earlier pass outputs held residue | mended: §2, §3, N2 read first |
| A3 measured error of earlier verdicts | mended: §2, §5 step 3, N2's calibration |
| A4 recall power too low | mended: §7 rules 4 and 5, recall measured against a calibration set and a sample, with re-read rules |
| A5 weakest premise tested last | mended: §7 order, N2 at step 2 |
| A6 point 3 without a node; retention tied to work | mended: N7; §9 retention dies with the session |
| A7 Q1 and Q2 re-asked | mended: both stated as ruled in §2; the questions removed |
| A8 zero free text and the lessons file | mended: §4 premise, §11 premise 6 |
| A9 handoffs accepted on five reads | mended: every handoff record read by the fleet, never accepted on an index |
| A10 drop reasons unchecked | mended: §3 opening, §5 step 1, §8 item 3 |
| A11 pull main between batches | mended: §5 |
| B1 unlanded work first | mended: N0 at step 1 of §7 |
| B2 sample cannot tell swept from not | mended: every item read by the fleet, none exempted; N2's result is the calibration set and sizes it; one question (Q1) |
| B3 no stopping rule | mended: §7 go/no-go and the stratum rule |
| B4 one file forces serial work | mended: shards and the overlap rule, §4 |
| B5 fleet for free text | withdrawn by the Coordinator; the free text is read by the fleet, §7 |
| B6 path check fails unrelated PRs | mended: path checks made at write time, not in the gate, §4 |
| B7 enums fixed before reading | mended: provisional enums, locked in the sample node |
| B8 unlanded-work text | mended: §3, §5 step 2 |
| B9 locators point at deleted sources | mended: statement stands alone; `origin` per evidence; §4 |
| C1 quotes not recomputable | mended: quotes and times checked at write time while the sources exist, §4; whether a script does it is N1's question |
| C2 removal cannot fire | mended: N6 with rejection by pull request and deletion as last criterion |
| C3 buffers.md misread | mended: §2 departures at the owner's word; rescue-set claim removed |
| C4 quote or paraphrase | mended: `text` union, §4 |
| C5 candidate paths | mended: `exists` or `new_under`, checked at write time, §4 |
| C6 privacy screen | mended: §6 existing program checks, candidate checks under §4's rule, second reader |
| C7 estimates ignore the pricing model | mended: §7 pricing model, per-node and per-part figures, reset from pilots |
| C8 fleet returns without a home | mended: §7 rule 3 (row shape, join checks) and records of the runs |
| C9 widening ambiguous | mended: §7 rules 3 to 5, each re-read with its trigger and size |
| C10 sample overlaps | mended: recorded locators excluded by script, §4 |
| C11 plan 1 is two stories | mended: two nodes, `local-state-lessons-tooling` and `local-state-lessons-sample` |
| C12 owner-held misused | mended: text-free proofs land in OCE as `repo-safe`; owner-held only for the owner's read of the sample |
| C13 free strings left in §9 | mended: every string field listed with its fate, §9 |
| C14 gaps in the derivation | mended: §9; the owner agreed the reading on 2026-12-21 |
| C15 recurrence and duplicates | mended: distinct `origin`; normalised duplicate check, §4 |
| The owner's suggested instrument, weighed as a proposal | §7: fleet, sampling, checks, low-confidence reads and residue kept; recall-tuned flags, windows and a recall measure against a calibration set in place of symmetric verdicts, items and negative sampling alone, with the reasons and both prices |
