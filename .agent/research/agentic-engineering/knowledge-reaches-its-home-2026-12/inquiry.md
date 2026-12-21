# Inquiry: can knowledge be placed by near deterministic means?

A Parallax inquiry at **core** depth, run with the `structured-inquiry` skill on the question the
[framing](framing.md) produced. It serves the strategic sketch
[`knowledge-reaches-its-home`](../../../plans/strategic/knowledge-reaches-its-home.plan.md).
Execution mode: one planner, one context, `emulated-reduced`; no stage here is independent of
another, and nothing here is independent assurance. Status at the end.

## Charter

- **Inquiry**: `knowledge-homes`, revision 1, 2026-12-21. Basis: the framing page; OCE `main` at
  `58de9c2e6`; the lessons file; the 283 candidates (private, counted only).
- **Purpose and impact**: that knowledge produced by work in any repository carrying the Practice
  reaches the surface its next reader meets when acting, placed with minimal effort by near
  deterministic means, so that later work is better.
- **Decision owner**: the owner (Jim). The Coordinator routes; this inquiry recommends.
- **Affected parties**: agents in every Practice-bearing repository, as readers and as writers;
  the owner; whoever runs `graduate`.
- **Non-goals**: salvaging the earlier checkout as such; the Knowledge Library's concept graph;
  any change to a foundational file (a session's work).
- **Claim types**: design (what key places knowledge), empirical (do typers agree; how much
  resolves), causal (does a placed lesson change behaviour).
- **Budget**: this inquiry spends reading and plain counts only. Its experiments are designed,
  not run.
- **Stopping condition**: a direction with a warrant and a falsifier, and two experiment designs
  whose results would change it.

## Scales

| Scale | Where it shows | What it changes |
| --- | --- | --- |
| The moment of learning | One agent, one observation, one action | The cost of typing at capture |
| The session | Its notes, its branch, its handoff | Whether the outlet is writable and the pile forms |
| The repository estate | 1,073 live homes in OCE by a generated index | Whether homes are addressable |
| The Practice across repositories | PDR-134's strata; one Practice read by many repositories | Which repository a lesson goes to |
| Over time | Recurrence of a lesson after its home exists | Whether a home works |

**Bridge claim B1** (moment of learning → estate): if the writer supplies a key the estate's
homes also declare, placement at estate scale becomes a join, with no reading. Assumption: homes
declare moments in the same vocabulary. Failure: homes are not typed, and the join returns
nothing (measured: only rules are typed today).

**Bridge claim B2** (estate → over time): a placement recorded as a dated instance lets a
script count recurrence after a home's date. Assumption: capture keeps being typed. Failure: new
knowledge stops being captured, so no recurrence is seen and silence is read as success.

## Frames compared

Four frames of the same problem, kept apart until the evidence below; the
[direction alternatives](direction-alternatives.md) set out what each would make the plan do.

- **F1, address by moment.** A key of kind, moment and stratum; homes declare moments; a script
  resolves; capture writes the key.
- **F2, retrieve at the moment.** Capture typed observations; the moment fetches them (a hook on a
  tool's use, a skill's opening); no placement until graduation promotes the recurring ones.
- **F3, address by concept.** PDR-134's concept layer and the ratified estate graph: harvest
  concepts first, write document-to-concept edges in front matter, derive the graph.
- **F4, better analysis.** Keep agent judgement as the placer and make it cheap: a generated home
  index, a shortlist script, one-turn judges.

**Crosswalk claim X1**: F1's moment and F2's retrieval tag are the same field; F1 and F2 differ
only in whether the home or the moment holds the text. The mapping is exact. **Crosswalk claim X2**:
F3's concept and F1's moment are different axes, about-ness against read-time; the mapping is
partial and lossy, since one concept is read at many moments. **Crosswalk claim X3**: F4's home
index is F1's resolver with an agent in the join; it maps onto F1 once homes declare moments.

## Evidence

Each item is a plain count by script over the files named, a passage read, or the planner's
reading of a sample, as marked.

| # | Evidence | Kind | Bears on |
| --- | --- | --- | --- |
| E1 | 18 `pattern` lessons name 10 kinds of home or none; 27 lessons' 29 paths span 12 kinds | count | Kind alone does not place (against the plain ontology-of-kinds form of F1) |
| E2 | 18 of 27 lessons are `partial` | count | Most placement extends an existing home: the instance, not the kind, is the question |
| E3 | 183 of 283 candidates mention neither a home id nor a home-kind word | count | The passages do not carry their home; the writer must add it or a reader must infer it |
| E4 | Of 35 gists read (one in eight), nearly all name a tool, command, ceremony or seat situation | sample reading | The moment is present to be typed (for F1, F2) |
| E5 | Rules: 51 situational with typed triggers, 76 core; skills: moment only in prose; patterns: `use_this_when` prose in 209 of 246 | count | Homes are not addressable by moment except rules (B1's failure condition holds today) |
| E6 | Frictions register: 169 of 227 entries name a target surface, as free text | count | Writers will name a destination at capture; free text defeats a join |
| E7 | The earlier 40-file read: 100 turns, 21,085,499 tokens summed, 66 home probes | measured, transcripts | F4's cost floor when the reader searches; capture-time typing is tens of output tokens |
| E8 | Phase A of the calibration: 283 candidates for 420,686 tokens summed; the judging stage priced at about 1.2M, its cost the 237,072-byte home index read by every judge | measured | F4 even with a generated index pays the index per judge |
| E9 | One lesson dropped as homed in a rule recurs in five candidates | count | Recurrence after a home exists is observable; F1's feedback (B2) has data |
| E10 | `graduate`: knowledge belongs where it is "read at the moment they change a decision" | passage | The Practice's own definition of a home is by moment (for F1, F2) |
| E11 | PDR-134 §1 strata decided by homing questions in order; §3 front matter carries addresses; ratified 2026-07-31, no ontology file tracked | passage, count | F3 is ratified and unbuilt; F1's stratum axis is already doctrine |
| E12 | The Knowledge Library: "No program finds a concept"; two questions asked of any content, what it is about and what form expresses it best | passage | F3's key is judgement by reading; the form axis is shared with F1 |
| E13 | The destinations table and `one-home` route a miss to removal or to the owner | passage | The current map contradicts the owner's first point |

## Synthesis

- **What the evidence jointly warrants.** Placement needs at least two keys: kind for the form of
  the home (E1, E12), and an axis that picks the instance. Moment is that axis for Practice
  knowledge (E4, E10), and the Practice already runs it for rules (E5). Stratum is doctrine
  (E11). Writers name destinations when asked (E6), and typing at capture is orders of magnitude
  cheaper than reading afterwards (E7, E8).
- **Conflicts.** E3 against E4 is a scope difference, not a contradiction: passages do not say
  where they go, but do say when they matter. E12 against F1 is a scope difference: the Library's
  about-ness is concepts across themes, read by people designing models; the Practice's about-
  ness for an acting agent is the moment.
- **Defeaters searched.** (a) Doctrine with no narrow moment, read in every session: it exists
  (several gists read state principles or owner rulings that bind always), and it resolves to
  `core` homes, which are few, foundational and costly to grow. Not a defeater of F1, a pressure
  it makes visible. (b) Moment vocabulary explosion: tool and surface values are open sets. The
  rules' trigger grammar already bounds them by globs and named tools. (c) After-the-fact typers
  disagree: unmeasured; the reproducibility experiment exists for it.

**Epistemic profile.** The direction (F1, with F2 kept for tool moments) is supported by counts
and passages, is untested on placement outcomes, and rests on one sample reading (E4) checked by
no second reader. Its two load-bearing unknowns are reproducibility of the key and coverage of
homes by moment; each has an experiment.

## Decision

Recommended, not taken: the owner decides.

- **Direction**: F1, address knowledge by the moment it must be read. F2's retrieval is the same
  key and is kept as an option for tool moments once observations are typed. F3's concept layer
  is not the placement key; it stays the ratified addressing system for about-ness and is not
  built by this plan. F4 is the temporary measure the owner named and is used only where a key
  cannot yet be resolved.
- **Probes before building**: the two experiments of the private records repository,
  `knowledge-home-coverage` (the owner's first point) and `knowledge-placement-reproducibility`
  (his second), on the 283 candidates and the 27 lessons. Each is designed on one page and waits
  for the owner's sign-off, as the `experiment` skill requires.
- **Values and constraints, apart from evidence**: owner attention is the scarcest resource;
  scripts decide only what is deterministic; foundational files are a session's to edit.

## World-return contract

After the first slice of the strategic sketch (the 27 waiting lessons placed by lookup), observe:

- for each of the 27, the home it was written into, and whether the resolver named that home;
- for each miss, which cause it named, and whether a home was then made;
- from that slice onward, per home, the count of new observations whose key resolves to it after
  it took its lesson, and of those the ones a reader judges to repeat the lesson (recurrence after
  a home).

Reopen this inquiry if: the reproducibility experiment's resolved-home agreement is under 60%; the
coverage experiment finds most useful candidates have no moment narrower than "always"; or typed
capture, once live, leaves the key empty or invalid in more than one entry in five.

## Status

`provisional`. It permits: the owner reading the strategic sketch, and signing off or refusing the
two experiment pages. It forbids: building the resolver into the Practice, changing the field
notes' format, or editing any home on the strength of this inquiry before the experiments report.
