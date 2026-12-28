---
fitness_line_target: 1100
fitness_line_limit: 1467
fitness_char_limit: 200000
fitness_line_length: 100
fitness_item_count: required
fitness_item_count_target: 0
fitness_item_count_soft: 2
fitness_item_count_hard: 3
fitness_item_dwell_target: 2
fitness_item_dwell_soft: 4
fitness_item_dwell_hard: 7
lifecycle_model: >-
  canonical pending-graduations register — every live item is decision-debt
  (status pending/due/overdue) until it is graduated, rejected, or marked
  duplicate. Provenance and adaptation are the safety net for a wrong call.
access_pattern: >-
  consolidation-pass-only — read at consolidations and drain sessions; not
  loaded every session by every agent
drain_strategy: >-
  Drain by DECIDING: graduate (write the doctrine into its rule/PDR/ADR/skill/
  role-template/check/code/governance-doc home, then remove the entry) or reject
  (decided not worth a home, with the reason). The decision-debt count falls only through a recorded
  terminal disposition — never by deleting an undecided item and never by raising
  a limit. Do not split, shard, or hide buffer depth.
fitness_rationale: >-
  The primary health signal for this buffer is the decision-debt count
  (fitness_item_count, target 0) — a flow-rate reading of whether graduation is
  keeping pace with capture. The line and character limits are a secondary
  structural signal: drain-cadence back-pressure for a consolidation-pass-only
  buffer, not a size cap. Recalibrated 2026-06-08: line hard 2200 -> 1467, target
  1500 -> 1100, so line-critical (hard x 1.5, the global ADR-144 ratio) lands at
  ~2200. Both signals are reported and acted on, never chased: substance is never
  trimmed to clear a zone (knowledge-preservation), and the register is drained
  down by deciding items, not by tombstone-removal.
merge_class: mostly-append-register
fitness_content_role: drainable-buffer
---

# Pending Graduations

The canonical register of **learned doctrine awaiting its permanent home** —
a lesson, pattern, or decision that is *already settled* and simply not yet
written into the rule / PDR / ADR / skill / role template / check / code /
governance doc where it will live and fire. Every live entry is decision-debt
(`status: pending/due/overdue`), drained by **graduating** it (write it into its home, verify, then remove the
entry) or **rejecting** it (decided not worth a home, with the reason). The
target is empty (`fitness_item_count_target: 0`); provenance and adaptation are
the safety net for a wrong call.

## What belongs here — and what does not

An entry belongs ONLY if all three hold:

1. **It is learned doctrine** — a settled lesson, pattern, or decision, validated
   by implementation, by surviving at least one later session uncorrected, or by
   an owner correction. Not a hypothesis, not a proposal, not a question.
2. **Its home is a doctrine surface** — a rule, PDR, ADR, skill, role template,
   check, code, or governance doc. (If the natural home is a *plan* or a
   *report*, the item is future work or a proposal, not a graduation — see below.)
3. **It is not yet written there** — the only outstanding act is authoring it
   into that home.

**Belongs** (worked shapes):

- *"The prove-the-checker-with-a-negative-control lesson is stable across three
  instances and is in no skill yet."* → graduates to the skill that is open when a checker is
  written.
- *"The decision-locus doctrine (product scope is the owner's; engineering is
  collaborative) is settled and uncorrected, but lives only in the napkin."* →
  graduates to a `user-collaboration.md` section.

**Does NOT belong** — route via the destinations table in
[`ephemeral-to-permanent-homing.md`](ephemeral-to-permanent-homing.md):

- **Future work / a build to do later** (*"author the portable Core PDR when a
  second repo adopts X"; "build the IDE plugin once the owner approves"*) → a
  plan, by the skill `plan`, or it is not done, with the reason. The underlying doctrine
  may already be homed; the *doing-it-later* is a plan, not a graduation.
- **A proposal or feasibility finding** (*"here is a design for an IDE
  integration plane"*) → a `reports/` or `research/` artefact, promoted to a plan
  on owner GO.
- **An open question** (*"what liveness primitive should the operating model
  carry?"*) → [`open-questions.md`](open-questions.md) if strategic, or a
  work plan of the delivery plan that needs the answer, if it is a design decision needing a session.
- **An operational what-next, or a decision met in the work** (*"should we
  re-establish the Director seat?"*) → [`repo-continuity.md`](repo-continuity.md)
  (Next Safe Steps) or the owning plan or thread record. A decision is made as
  the decision lenses of the skill `reason` say and recorded there as made; what
  that page reserves for the owner is asked at the moment it gates the work.
- **A tooling gap** → the frictions register.

The test: if you cannot name the *exact* rule / PDR / ADR / skill / role template /
check / code / doc section the entry will be written into, it is probably not a
graduation — find its real home above. An item only remains live decision-debt when it is genuinely settled
doctrine, has a doctrine home, and that home just has not been authored yet. An entry
leaves this file by its exact title: the five bullets above share the entry shape, so a
removal by shape takes them too (2026-10-14).

## Draining and dwell

Each consolidation decides *every* decidable item — graduate or reject — toward
an empty register. An item stays only when a named constraint genuinely blocks
authoring its home now. The anti-starvation guard is the **dwell-time axis**
(`fitness_item_dwell_*`, target 2 / soft 4 / hard 7 days): it surfaces the
*oldest* undecided item's age and escalates it. The dwell reading is **age, not
a hedge** — a short dwell is never licence to leave a decidable item undecided.

New capture appends below as inline-bracket entries — `- **<title>**` then a
backtick-wrapped inline `[…]` block (may wrap across lines) with pipe-separated
`captured / source / target / trigger / size / status` fields (schema:
`agent-tools/src/practice-fitness/item-count.ts`). Every field name carries a
colon (`captured: …`, `trigger: …`). The bracket must NOT be fenced — a fenced
or unwrapped block is silently uncounted (it raises a malformed finding).
`target` must name a doctrine surface (rule / PDR / ADR / skill / role template /
check / code / governance doc); if it names a plan or report, the item belongs
elsewhere. **After ANY
append, run the parser's own readout** (`pnpm practice:fitness:informational`,
the Live decision-debt line) **and verify the count MOVED** — colon-less
fields once left four items reading as a clean register (vacuous-green in a
debt register, 2026-07-08).

<!-- New pending-graduation capture appends below as inline-bracket entries. -->

- **A self-set binding names its exception**
  `[captured: 2026-12-21 | source: an earlier checkout's local records, placed by the graduation
  batch of 2026-12-21 | target: the skill
  .agent/skills/change-custody/pr-lifecycle/, open when a seat limits its own pushes or rounds;
  related PDR-140 | trigger: one recorded application of the shape that held, with the
  sitting, its date and who ruled it, which proves the shape by implementation; or
  a second failure record independent of the first | size: one clause | status: pending]`
  **The shape.** A binding a seat sets on itself ("no further push", "no further round", "I will
  not touch this again"), where the owner has not set the limit, names its own exception at the
  moment it is made, or it is made the owner's. "No further push unless a required check fails"
  holds. "No further push" breaks the first time a good reason arrives, and a good reason always
  arrives.
  **Why.** A limit nobody else set has nobody else to lift it, so the seat that made it is also
  the seat that judges the exception, under the pressure the limit was meant to resist. Naming
  the exception in advance moves that judgement to a calm moment. Giving the limit to the owner
  moves it to someone the pressure does not reach. A broken self-binding costs more trust than
  the binding gained, because the reader of the first statement relied on it.
  **What was seen.** Two records of September 2026 state the failure the shape cures: a self-set
  no-push binding that named no exception did not hold (2026-09-05), and the same finding in a
  consolidation audit of 2026-09-06. The audit may report the event; their independence is not
  established, so the count is one failure (`n = 1`), and no application of the shape is
  recorded. It is a cure shape, which claims nothing about frequency. It is broadly
  applicable and stable and prevents a recurring mistake; it is not yet proven by implementation.
  **Near it.** A seat passed its own limit on eval runs at once; there the limit was forgotten and
  not overridden (`.agent/memory/active/archive/field-notes-2026-12-24.md`, 2026-12-05).
  **Relationship.**
  [PDR-140](../../practice-core/decision-records/PDR-140-review-response-pricing.md) names the
  exception for one self-set limit, a review-round budget. This is the general form: any limit
  a seat sets on itself.
  **Prediction.** A self-set limit stated with its exception is not broken in the session that
  set it; falsifier: two records of a seat crossing a limit whose exception it had named.

## Slow lane (PDR-130 — constitutional-class concepts, decided at their review date)

Rows here are live deliverables under a named review gate, NOT decision-debt:
each carries a prediction, a falsifier, and a review date, and is decided
(promote / kill-with-reasoning) AT that date. A dedicated consolidation passes
these by unless a review date has arrived. **Bootstrap exception: a row tracking an
ALREADY-ACCEPTED record is decided retain vs retire-by-its-own-falsifier at
review — promote/kill applies only to not-yet-minted concepts.**

| Concept | Prediction (by review) | Falsifier | Review |
| --- | --- | --- | --- |
| No row is under review. | — | — | — |

**Decided at review, 2026-11-19** (the dedicated consolidation of that date; PDR-130 keeps a decision with its reasoning).

- *Settlement under sampling reviewers* (review 2026-10-19): promoted as carried. The concept is
  already doctrine in the pull-request lifecycle skill ("A sampling finder has no fixed point —
  cure the CLASS, not the instance"). The prediction was first exercised by oaknational#1023
  (4,829 files): its two review rounds that needed a cure took one push each, and no class cure
  drew a further round on the same class. The earlier qualifying landing, pull request 375,
  drew no vendor review round and did not exercise it. The prediction says "per estate"; one
  estate now exists.
- *Blame-referent calibration* (review 2026-10-26): retained, as a row tracking an accepted
  record (PDR-094). Its falsifier is a reversal-grade retention correction despite the written
  line. The curating seat read the napkin of 2026-09-29 to 2026-11-19 whole and found none after
  the refinement logged on 2026-10-14; that is one seat's reading of one surface.

**Decided at review, 2026-12-23** (the dedicated consolidation of that date).

- *A signal is not the fact it stands for* (review 2026-12-15): promoted, as one line of
  `principles.md` §First Question. The prediction held: the pattern `signal-read-as-fact` files
  instances from six seats' letters of 2026-09-21 to 25 in kinds of signal that the rule
  `one-instance-is-an-observation` and the instrument clause of `verify-dont-trust` do not name,
  among them a name read as its content, a relayed count and a heartbeat read as presence. The
  falsifier, that every instance is one those forms already cover, did not fire. The two instances
  logged on 2026-10-14 were of kinds already named, and count neither way. Prediction for the
  line: a seat about to act on a signal of a kind no rule names reads the fact first; falsifier:
  two instances filed against the pattern, after this date, by seats that had read the line.
- *Clocked obligations starve unclocked jobs* (review 2026-12-20): promoted as carried, with no
  directive line. The operating form is step 7 of the graduate skill's `until-done.md`: where a
  standing rule with a deadline would spend the headroom reserved for the pass's directive edits,
  the collision is put to the owner once, at its first occurrence. The prediction held in its one
  logged instance (2026-10-14), with a limit: the owner had already ranked the job above the fold
  when he seated the pass, so the seat's own surfacing of the collision was not tested. The pass
  of 2026-11-28 also met a late fold, and there too the owner had ranked the job first. A
  directive line is not added, because the only clock the concept was seen with is gone: since the
  owner's word of 2026-12-01 the fold's trigger sets no deadline. That leaves a gap, stated here:
  `until-done.md` covers only a dedicated pass, and `principles.md` §Owner Direction Beats Plan
  names the plan, not a standing rule. If a rule with a deadline takes a job's budget again, that
  is a new instance, and the reason to write the line.
