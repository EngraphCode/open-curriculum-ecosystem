# Framing: how knowledge produced by work reaches its home

The framing behind the strategic sketch
[`knowledge-reaches-its-home`](../../../plans/strategic/knowledge-reaches-its-home.plan.md).
Made by a planner on 2026-12-21 with the `free-play` and `concept-exploration` skills, in that
order, before the [inquiry](inquiry.md). Every count below was made by a plain script over files
named here, or is the planner's reading of a sample, and says which.

## The owner's words this answers

The owner, 2026-12-21, after a pipeline for salvaging lessons from an earlier checkout's local
state had been priced and re-priced:

1. "All useful knowledge needs a home, we don't reject knowledge because we don't know where to
   put it. However, we should know where to put it. Not being able to identify a home means either
   a flaw in our analysis, or a missing home which we must create."
2. "Placing knowledge by analysis is a temporary measure, we need to move towards a system where
   knowledge can be placed with minimal effort by near deterministic means."
3. "Step back and reflect on what we are trying achieve, and why, for whom, to what end, then step
   back again. Our goals are much, much bigger than what we happened to be looking at last. What
   should we be considering?"

Earlier the same day: "searching for homes is a decision being made where there should be a
determinstic answer, and we fix that medium-term by having all plan files, all events, all records
having an ontology, and that ontology linking out to definitions of where knowledge lives"; and the
Practice's [PDR-145](../../../practice-core/decision-records/PDR-145-schemas-and-ontologies-are-structured-data.md):
every schema and ontology is structured data, never prose.

The reading the owner confirmed ("Yes that is what I meant"): the Practice is a system that
learns. Work produces knowledge, the knowledge reaches the place where the next agent or person
meets it, and their work is better for it.

## Free play: the harvest

Entered with no question: the 283 candidate passages a find stage marked in 40 old handoff files
(gist, exact quote, section heading, date), the 27 lessons in
[`local-state-lessons.json`](../../../memory/operational/local-state-lessons.json), the frontmatter
of the Practice's homes, and the Knowledge Library's `collection-structure` skill. The candidates
are local state of a checkout, unassessed for privacy, and are not quoted here. Seeds are
associations, not findings; the inquiry tests the ones that crossed into exploration.

Kept seeds:

- **Almost every passage carries the moment it matters at.** Reading one gist in eight (35 of 283,
  the planner's reading of a sample) reminded me of a stack trace: nearly each one names the tool,
  command, ceremony or seat situation where it bites. The passage already says when it should be
  read.
- **Knowledge went where it could be written.** The section headings that hold candidates include
  ones saying their content waited for a commit to be allowed, was routed to another seat to fold
  in, or bound the team though none of it was in the tracked corpus. This looked shaped like water
  finding the lowest open channel: the home was not writable at the moment, so the nearest state
  file took it.
- **An unresolved symbol.** The owner's first point reads like a linker's error: a reference that
  resolves to nothing is either a misspelled name (a flaw in the analysis) or a missing
  declaration (a home to create). A linker never drops the reference.
- **A tool's own help text as a home.** Several candidates are facts about a tool the Practice
  itself owns. The one surface certain to be in front of the agent at that moment is the tool's
  own output.
- **The recurrence that should have been impossible.** One of the three known lessons the earlier
  reader dropped as already homed in a rule appears in five separate candidates. A home that exists
  and still lets the lesson recur is a home that did not fire.

Discarded, visibly:

- "Headings could type the knowledge." Already measured false in the same work: 123 distinct
  section headings for 283 candidates, and a heading class tightened to keep every known lesson
  removed almost nothing.
- "The handoff files are a compost heap that should be turned." Forced; it adds no mechanism.
- "Make every handoff a structured record." Already the owner's ruling for session-state records;
  not a seed.

## Concept exploration: the four movements

### 1. Reflect on the raw observations

What I inherited: the Coordinator's step back framed the cure as "an ontology of the kinds of
knowledge the work produces, each linked to the definition of where it lives". The unit is
inherited as "a lesson" and the act as "placement".

What was observed (script counts, from the files named):

- **The lesson's kind does not predict its home.** In `local-state-lessons.json` the 18 lessons
  of kind `pattern` name homes of 10 different kinds (rules, patterns, ADRs, governance pages,
  operations pages, reference pages, reports, code, a PDR) or none. The 27 lessons' 29 home paths
  span 12 kinds of home. 9 lessons name no home at all.
- **Most knowledge extends a home that exists.** 18 of the 27 are `partial`: a careful reader
  found a home and named what it lacks.
- **The candidates rarely say where they belong.** 183 of the 283 mention neither a home's
  identifier nor a word for a kind of home (`rule`, `skill`, `pattern`, `PDR`, ...).
- **Only rules are addressable by moment.** Each rule declares when it loads: 76 are `core`
  (always), 51 `situational` with a typed trigger (`ceremony:` 13, `session:` 6, `surface:` 23,
  `tool:` 9) in [`RULES_INDEX.md`](../../../../RULES_INDEX.md). The 32 skills carry only `name`,
  `description` and `classification`, their moment in prose. Of 246 patterns, 209 carry
  `use_this_when` in prose; all carry `layer` (close to PDR-134's stratum) and `category`.
  References, ADRs and PDRs carry no moment.
- **Writers name a destination when asked, in free text.** The frictions register asks every entry
  for a "Target surface": 169 of its 227 entries give one, as free text (the commonest values name
  an agent-tools command).
- **Placement after the fact is costly.** The earlier read of 40 of these files took 100 turns
  and 21,085,499 tokens summed over every turn, 66 of its tool calls probes for a home (the
  laptop Coordinator's records; measured from transcripts).
- **The Practice already defines a home by moment.** `graduate`'s Conservation Invariant:
  knowledge exists "where they do the most good — read at the moment they change a decision".

### 2. Define the problem space

- **Kind of thing.** The design of a socio-technical loop (agents, people, files, gates);
  complex, at system altitude. The question is how the loop places, not what one lesson says.
- **Gap.** Knowledge produced by work does not reliably reach the surface its next user meets when
  acting. When it is placed later, placement is analysis: costly, not reproducible, and so far
  used as a filter that drops what it could not place or found placed.
- **Who it harms.** The agent who repeats a learned mistake (the five recurrences above; the
  earlier checkout's coordination records hold one friction six times and another nine times over
  weeks, by the laptop Coordinator's count); the owner,
  whose attention goes to repeats and to questions of where things go; whoever graduates, who
  reconstructs by reading what the writer knew.
- **Mechanism (the hypothesis).** Four causes, each enough to stop the loop:
  1. capture is free text, so where it belongs must be rebuilt later by reading;
  2. homes are addressable by title, not by the moment they are read, so "where" means reading the
     estate;
  3. at the moment of learning the right home is often not writable (shared file, no authority,
     commit not allowed), so knowledge goes to the nearest state channel, where no one reads it
     when acting;
  4. nothing reports that a homed lesson recurred, so a home that does not fire is never mended.
- **Constraints.** PDR-145; PDR-134's strata and direction law; foundational files are edited by
  sessions, not sub-agents; owner attention is the scarcest thing; scripts decide only what is
  deterministic; nothing private reaches OCE; cost is counted in tokens summed over every turn.
- **Success.** An agent at an action moment meets what was learned about that moment. A writer
  places a new piece of knowledge in seconds, by naming what they already know, and a script
  resolves it. A placement that fails names its cause. A home that does not fire is visible by
  count.

### 3. Reflect on possible solutions

- **The fluent first answer, "an ontology of kinds, each linked to its home", fails on the data.**
  Kind decides the form a home takes (a constraint, a procedure step, a fact, a rationale), not
  which home. Two lessons of one kind belong in different places because they are read at
  different moments.
- **The second axis is when it must be read.** The Practice already has a closed vocabulary for it
  in the rules' triggers (`tool:`, `surface:`, `ceremony:`, `session:`), and the role ontology
  adds `role:`. The writer knows the moment for free: it is what they were doing.
- **The third axis is where it is true.** PDR-134's stratum, decided by its homing questions in
  order, sends a lesson to the Practice, the host repository or a private home. The owner's ruling
  that a lesson which cannot be public is probably at the wrong granularity is this axis.
- **An inversion.** Instead of placing knowledge in homes, the moment could fetch it: a hook at a
  tool's use surfaces the observations typed with that tool. Retrieval and placement need the same
  key, so the key is robust to which of them wins; the
  [direction alternatives](direction-alternatives.md) weigh them.
- **The graph already ratified.** [PDR-134](../../../practice-core/decision-records/PDR-134-knowledge-strata-carriers-and-the-concept-layer.md)
  and the strategic node
  [`planning-and-intent-estate`](../../../plans/strategic/planning-and-intent-estate.plan.md)
  (both ratified 2026-07-31) say front matter carries addresses and every unit of knowledge is
  graph-addressable. No ontology file is tracked today. The fluent second answer, "build that
  graph", repeats a shape that has not delivered in five months; the smaller cure is the one key
  those records already imply, written on homes first.
- **What the prose map says on a miss.** The destinations table in
  [`ephemeral-to-permanent-homing.md`](../../../memory/operational/ephemeral-to-permanent-homing.md)
  is the Practice's map from kinds of substance to homes, held as prose. On no match it asks
  whether the content is useful enough to keep and says removal is valid; non-trivial moves go to
  the owner. The `one-home` skill also puts a home that cannot be named to the owner. Both
  contradict the owner's first point: a miss is a finding with a cause, which the system names.

### 4. Synthesise and propose

The problem frame: **"where does this go?" is answered by when it must be read, what form it
takes and where it is true.** Kind alone cannot answer it.

The proposal, each with its warrant and falsifier, is tested in the [inquiry](inquiry.md) and
planned in the strategic sketch:

1. **A placement key of three typed fields**: kind (form), moment (from a closed vocabulary a
   script enumerates from the repository) and stratum (PDR-134). Warrant: the moment is present in
   nearly every passage read, and graduate's own invariant defines a home by it. Falsifier: two
   independent typers' keys resolve to the same home less than 80% of the time on a fair sample
   (experiment `knowledge-placement-reproducibility`).
2. **Homes declare the moments they are read at**, as rules already do. Warrant: rules are the one
   kind addressable today, and the one kind whose loading is mechanical. Falsifier: most
   unresolved items turn out to have no home at their moment at all, so declaring moments on
   existing homes would not help (experiment `knowledge-home-coverage`).
3. **A script resolves a key to homes; a miss names its cause**: an invalid key (a flaw in the
   analysis), a home that exists and does not declare the moment, or no home of that kind at that
   moment (a home to make). Warrant: the owner's first point, read as a linker reads a reference.
4. **Capture writes the key at the moment of learning, into a place that is always writable**:
   one observation per file on the session's own branch, the event shape. Warrant: the harvest's
   second seed and the owner's ruling that notes may go on any branch. Falsifier: writers at
   capture leave the key empty or wrong as often as after-the-fact typers do.
5. **Each placement is a dated instance on its home, and recurrence after the home's date is
   counted**: a script counts the new observations resolving to a home, and a reader judges which
   of those few repeat its lesson. Warrant: the unused `recurred-despite-home` status in the lessons schema and the five
   recurrences above. Falsifier: recurrence counts do not change which homes are mended.

## What changed in the framing

- From "an ontology of kinds linked to homes" to "a key of kind, moment and stratum", on the
  measured spread of kinds over homes.
- From "the old checkout's pile is free text in state channels" to "free text written where it
  could be written": the cure is an always-writable typed outlet beside the strict state schema,
  not only the strict schema.
- From "is it homed?" as a filter to "is it homed?" as a lookup whose miss is a finding, and whose
  hit is a dated instance that feeds the measure of whether the home works.
- From five ontologies to one key: the role ontology supplies the `role:` moments, the events
  ontology the envelope of an observation, the session-state schema the reason an outlet is needed,
  PDR-145 the form, and the planning ontology the home for the kind "future work".

## Unresolved evidence that could change this

- Whether doctrine with no narrow moment (principles, owner rulings that bind every session) is a
  large share of useful knowledge. If it is, "always" becomes the commonest moment and the always-
  loaded surfaces grow; the coverage experiment measures the share.
- Whether writers at capture type better or worse than after-the-fact typers. No old data can show
  it; the first live use of typed capture is its test.
- Whether the moment vocabulary stays small enough to choose from in seconds.
