---
id: knowledge-reaches-its-home
node_type: strategic
name: Knowledge reaches its home
overview: >-
  Knowledge produced by work reaches the surface its next reader meets when acting, placed by its
  writer with minimal effort and resolved by a script, so that a failed placement names a flaw in
  the analysis or a home to make, and no knowledge is lost for want of a home.
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: FRAME-1
impact_areas:
  - practice-and-estate
depends_on:
  - plan: planning-and-intent-estate
    kind: beneficial
  - plan: outcome-informed-practice-learning
    kind: beneficial
tickets: []
last_updated: 2026-12-21
---

# Knowledge reaches its home

The owner, 2026-12-21: "All useful knowledge needs a home, we don't reject knowledge because we
don't know where to put it. However, we should know where to put it. Not being able to identify a
home means either a flaw in our analysis, or a missing home which we must create." And: "Placing
knowledge by analysis is a temporary measure, we need to move towards a system where knowledge can
be placed with minimal effort by near deterministic means."

The framing is in [framing](../../research/agentic-engineering/knowledge-reaches-its-home-2026-12/framing.md),
the inquiry that tested it in
[inquiry](../../research/agentic-engineering/knowledge-reaches-its-home-2026-12/inquiry.md), and the
framings it was chosen over in
[direction alternatives](../../research/agentic-engineering/knowledge-reaches-its-home-2026-12/direction-alternatives.md).

## Outcome

In every repository that carries the Practice:

- an agent or person about to act meets what has been learned about that action, because the
  knowledge sits on a surface read at that moment;
- whoever learns something places it in the time it takes to name what they were doing, what form
  the knowledge takes and where it is true, and a script resolves those three to a home;
- a placement that resolves to nothing says why, in the owner's two classes: a flaw in the
  analysis (the key was wrong, or a home exists that does not say when it is read), or a missing
  home (no home of that kind is read at that moment), which is then made;
- a home that lets its lesson recur is seen by count, and mended.

## User groups and value

- **An agent acting in a Practice-bearing repository** (the commonest reader): at a tool call, a
  ceremony, a surface or a seat's situation, the lessons for that moment are on the surface in
  front of it, so it does not repeat a mistake the Practice has already learned. Hypothesised;
  the recurrence count is its evidence.
- **The agent or person who has just learned something** (the writer): one short typed entry,
  written where it can always be written, places the knowledge. No search of the estate, no
  question to the owner. Offered; the reproducibility experiment tests whether the key is near
  deterministic.
- **The owner**: no question of where a thing goes; misses arrive as named homes to make, and
  recurrence arrives as named homes that do not work. Offered.
- **Whoever graduates knowledge** (any seat running `graduate`): placement becomes a lookup and a
  write, and judgement is spent on the wording and on the misses. Offered.
- **Other repositories that adopt the Practice**: the key's stratum sends a lesson to the Practice
  or keeps it in its repository by one test (PDR-134), which a Practice that learns from every
  repository needs (PDR-143). Hypothesised.

## The bet

Placement is keyed by **when the knowledge must be read**, not by what kind of knowledge it is.

- **The key.** Three typed fields: **kind**, the form the knowledge takes (a constraint, a
  procedure step, a fact about a tool or surface, a rationale, a recurring problem and its cure, a
  ruling, a friction, an open question, future work); **moment**, when it must be read, from a
  closed vocabulary a script enumerates from the repository (the rules' trigger grammar `tool:`,
  `surface:`, `ceremony:`, `session:`, with `role:` from the role ontology and `always` for what
  binds every session); and **stratum**, where it is true (PDR-134: Practice, repository, private).
- **Homes declare the moments they are read at**, as every situational rule already does in its
  trigger. Kind picks the form of home; moment picks the instance; stratum picks the repository.
- **A script resolves a key to homes.** It decides nothing about meaning. A miss is classified by
  construction into the three causes of the outcome.
- **Capture writes the key at the moment of learning, in a place that is always writable**, so
  knowledge stops going to whatever state file was open. The session-state records can then hold
  state alone, as the owner ruled, because knowledge has its own typed outlet beside them.
- **Every placement is a dated instance on its home**, and recurrence after the home's date is
  counted. This is the first evidence of whether placed knowledge changed anyone's work; the
  positive half of that evidence belongs to
  [`outcome-informed-practice-learning`](outcome-informed-practice-learning.plan.md).

What this bet does not do instead: build the concept graph first (concepts are found by reading,
so placement by concept is analysis); fetch knowledge at the moment without placing it (kept as
an option for tool moments once capture is typed); or tune agent analysis further (the owner named
it temporary).

## Premises

Each is checked by the premise review; the untested ones have a named test.

1. A piece of knowledge's kind decides the form of its home, not its instance. Measured: the 18
   lessons of kind `pattern` in `local-state-lessons.json` name homes of 10 kinds, or none.
2. The moment a piece of knowledge must be read is known to its writer and can be named from a
   closed vocabulary. Supported by a planner's reading of 35 of 283 old candidate passages;
   untested for reproducibility (experiment `knowledge-placement-reproducibility`).
3. Homes can declare their moments in that vocabulary, and a platform can load or show a home at
   its moment. True of rules today (51 situational triggers, 76 always loaded); untested for skills,
   patterns and references.
4. Most useful knowledge has a moment narrower than `always`. Untested (experiment
   `knowledge-home-coverage`).
5. A miss can be classified into the three causes mechanically, with a reader needed only to
   confirm the class. Untested (the coverage experiment).
6. Recurrence after a home's date is evidence the home did not fire. One observation: a lesson
   dropped as homed in a rule recurs in five old candidates.
7. Writers at capture type the key at least as well as after-the-fact typers. Untestable on old
   material; the first live use of typed capture is its test.

## What exists, and what contradicts it

Exists and is reused:

- The rules' trigger grammar and loading, the closest thing to the whole mechanism
  ([`RULES_INDEX.md`](../../../RULES_INDEX.md)).
- PDR-134's strata and their homing questions, and its law that front matter carries addresses
  ([PDR-134](../../practice-core/decision-records/PDR-134-knowledge-strata-carriers-and-the-concept-layer.md)).
- PDR-145: every definition here (the kinds, the moment vocabulary, the map, the observation's
  shape) is structured data.
- The destinations table of
  [`ephemeral-to-permanent-homing.md`](../../memory/operational/ephemeral-to-permanent-homing.md),
  the map from substance to home, which becomes data.
- Patterns' `layer` and `use_this_when`, the frictions register's target surface, and the lessons
  schema's unused `recurred-despite-home` status: partial keys and a feedback state already named.
- [PDR-130](../../practice-core/decision-records/PDR-130-two-speed-learning.md): every graduation
  carries a prediction and a falsifier, such as "if X recurs". Step 8's count is that falsifier
  computed instead of recalled.
- [PDR-119](../../practice-core/decision-records/PDR-119-agent-memory-as-an-event-graph-with-renderers.md)
  (proposed): memory as immutable events with renderers, the shape an observation takes.
- The ratified [`planning-and-intent-estate`](planning-and-intent-estate.plan.md): this node's key
  is written in the front matter that node's carriers define, and its graph can read it. Minimum
  shippable shape without that node: the key and resolver work over front matter alone.

Contradicts it, and is mended by the work that next changes it:

- The destinations table is prose, and on no match asks whether the content is worth keeping and
  says removal is valid; it sends non-trivial moves to the owner.
- The `one-home` skill puts a statement whose home cannot be named to the owner as a question.
- Field notes are free text with no key, so every later placement is analysis.
- Skills, references, ADRs and PDRs say when they are read only in prose, or not at all.
- The lessons file's `kind` field does not predict a home, and its homes are free paths.

## Where the five designs join

The ontology of roles and templates for sub-agents, the events ontology, the session-state schema,
PDR-145 and the Knowledge Library's structure:

- **The role ontology** supplies the `role:` moments; a template, component or agent definition
  is a home read at a role's moment, so the front matter those files gain in the roles-and-templates
  work is this node's "homes declare their moments" for one region of the estate.
- **The events ontology** supplies the envelope of an observation (identity, time, session, role).
  An observation is an event with exactly one statement and a key; a session-state event has
  none.
- **The session-state schema** refuses free text; this node's outlet is where that text goes
  instead. The two land together or the strict schema is broken again.
- **The planning and delivery ontology** is the home of the kind "future work", and its "where an item
  goes" is placement for work items. Its form (OWL, SHACL, SPARQL, agreed by the owner on
  2026-12-20) is the form the kinds and moments take in the Practice, so one ontology holds them.
- **The Knowledge Library** asks two questions of any content: what it is about, and what form
  expresses it best. The form axis is this node's kind. Its about-ness is concepts found by
  reading, for readers designing models; that is not joined here, and its concept graph is the
  Library's own.

## Delivery

In this order. Each step names its user, what they can then do, the role and tier that does it,
and an estimate in tokens summed over every turn (estimated, with its basis), raw and doubled.
Bases, measured on 2026-12-21: a one-turn reading agent costs about 70,000 tokens a turn (the
calibration's phase A, 420,686 over 6 turns); a long reader about 210,000 a turn (21,085,499 over
100 turns). The figure a harness reports when an agent stops is its last-turn context and is
never used here.

1. **The owner reads this sketch and signs off, or refuses, the two experiment pages**,
   `knowledge-home-coverage` and `knowledge-placement-reproducibility`. They are kept with their
   data, which is unassessed local state and does not come to this repository.
2. **The instrument.** A builder (strong) makes, in the experiments' private folder: the
   kinds-to-homes map as data, from the destinations table; a script that enumerates the moment
   vocabulary from the repository; a script that lists each home's declared moments from
   structured fields only; and the resolver. User: the experiments, then step 4. Estimate 2.4M to
   3.6M (20 to 30 turns at 120,000); doubled 7.2M. Stop: the resolver run on the 27 lessons' keys
   by hand returns each `partial` lesson's named home among its results, or the build stops and
   reports.
3. **The two experiments run once, as designed.** Runners on the strong tier, as the pages say.
   Estimate 0.49M; ceiling 1.0M. Stop: after the one comparison each; results to the Coordinator
   and the owner. Nothing further runs on an unclear result.
4. **First slice: the 27 waiting lessons placed by lookup.** A session (strong), since several
   homes are foundational files. Each lesson gets its key, the resolver names its home, the lesson
   is written there as a clause or a dated instance, and each miss is classified and its home made
   or put to the owner as a named home. The temporary lessons file and its validator are then
   removed. User: every agent who acts at those 27 moments meets the lessons. This finishes the
   placing part of the graduation work now in hand. Estimate 4M to 8M
   (about 40 turns at 100,000 to 200,000, over two or three small pull requests split by home
   kind); doubled 16M. Stop: at the midpoint, after the first pull request, the session states what
   the resolver got right and wrong.
5. **The rest of the earlier checkout's knowledge.** A find stage over the 195 unread handoff
   files and the comms residue, one-turn typing agents, the resolver, a strong reader for the
   misses only. User: agents meeting those lessons; the owner, who can then delete the checkout.
   Estimate 7M to 10M (the handoff files about 2M to find at phase A's rate and 1.7M to type and
   judge; the comms residue of 7,783,454 bytes about 4M to 6M at 2 bytes a token); doubled 20M. It
   is priced to the owner again from the experiments' measured costs before it runs. Stop: the
   checkout's pre-deletion check, then the owner's own command.
6. **Typed capture.** Its design (where an observation is written, its shape as data, how the key
   is checked when it is written) is a delivery plan of its own, ratified before it is built, and
   written from the experiments' results. User: every writer, who places knowledge as they write
   it. Needs the kinds and moments in the Practice's ontology, so it follows the first version of
   the planning and delivery ontology. Estimate for the design 1M; the build is estimated in its delivery plan.
7. **Homes declare their moments.** Skills, patterns and references gain their moments as data,
   typed once by one-turn agents from their own descriptions and reviewed, then written by script.
   User: every lookup, which then resolves instead of missing for the estate's reasons. Follows
   the roles-and-templates front matter, which does the same for templates and agent definitions.
   Estimate
   2M to 4M; doubled 8M.
8. **Recurrence by count.** A script counts, per home, the new observations whose key resolves to
   it after the date it took its lesson; whoever graduates reads those few and judges which repeat
   the lesson, and that number is read against the graduation's PDR-130 falsifier. User: the owner and whoever graduates, who see which homes do
   not fire. Estimate 1M to 2M; doubled 4M.

Steps 2 to 5 finish the graduation work now in hand. Steps 6 to 8 follow the first versions of the
roles-and-templates ontology and the planning and delivery ontology, and are not started before the
owner places them in his order of work.

## Dependencies and fences

- **Foundational files** (`.agent/rules`, `.agent/directives`, `.agent/practice-core`,
  `.claude/rules`, the root `CLAUDE.md` and `AGENTS.md`) are edited by a session, never a
  sub-agent (PDR-003). Step 4 is a session's for that reason. The destinations table and the
  `one-home` skill are mended by the work that next changes them.
- **`.agent/sub-agents/roles.md` and a structured role ontology** wait on an agreed division of
  the roles-and-templates work between the two Coordinator seats on it, not yet made. No step
  here touches them; the `role:` moments wait for it.
- **The ontology's form** is the planning and delivery ontology's (W3C forms, PDR-134 §5; OWL,
  SHACL and SPARQL at the owner's word of 2026-12-20). The experiments' JSON map is private, temporary
  instrument data and is not the Practice's definition.
- **Privacy.** The old checkout's text is unassessed; it stays in the private experiment folders,
  and only counts and shapes reach this repository.
- **The Engraph fork only.** No call to any of Oak's repositories.

## Out of scope

- The Knowledge Library's concept graph and its structure.
- Harvesting concepts or building the estate graph of `planning-and-intent-estate`.
- A fetch at the moment (a hook surfacing observations), until typed capture exists.
- Measuring whether a placed lesson improved later work beyond recurrence: that is
  `outcome-informed-practice-learning`'s.
- Extracting the Practice into its own entity.

## Success looks like

- The 27 lessons of `local-state-lessons.json` are each in a home, the file is gone, and each
  placement's key and the resolver's answer are on the record of step 4.
- Every miss of steps 4 and 5 is classified, and every home it named is made or has the owner's
  answer.
- A writer's observation resolves at write time, or names its miss.
- Per home, recurrence after its date is a number `graduate` reads.
- The earlier checkout's knowledge is reached and the owner has deleted the checkout.
- What this node does not claim: that a lesson in its home is obeyed, or any coverage of homes by
  moment as a target.

## What could not be settled here

- Where an observation is written (one file per observation on the session's branch, or a typed
  entry in the field notes): it decides whether capture is always writable and is the design of
  step 6, after the experiments.
- How doctrine that binds every session is kept from swelling the always-loaded surfaces: the
  coverage experiment measures its share first.
- The cost of steps 2, 4 and 5 rests on per-turn rates from two jobs; the experiments' measured
  spend replaces them.
