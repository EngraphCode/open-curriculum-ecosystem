---
name: oak-graduate
description: "Graduate what has built up across sessions into durable homes: lessons, the field notes, Practice Core drift. Use when a session close's gate fires, or for a dedicated pass run until done. Not for session capture (checkpoint)."
---

<!-- Generated from `.agent/skills/knowledge/graduate/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Graduate

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Move what has built up across sessions into the durable home where it does the most good. This is the
distil-and-graduate edge of capture → distil → graduate → enforce (ADR-150, PDR-011, PDR-014, PDR-046).

- **It is not the ordinary end of a session.** A session closes with
  [`checkpoint`](../../../.agent/skills/checkpoint/SKILL-CANONICAL.md), which also captures the session's own surprises and candidates.
  Run this skill only when one or more of the triggers below hold.
- **Who runs it.** No role is needed. When the checkpoint's consolidation gate fires, the seat that runs the checkpoint
  runs this: the seat itself in a one-seat session, the closeout owner in a team, the Coordinator where there is one,
  who runs it at every closeout. A dedicated pass belongs to the seat the owner gives it to.
- **One instance is enough** to graduate a lesson (PDR-100). Give it with its count and what would show it wrong; it
  says nothing of how often the fault comes.
- **Count before you name.** Where a record draws a pattern, class, tendency or rule from cases, the same sentence gives
  how many there were, what makes them independent, and what they are compared with. Below three it is an observation:
  write what happened, where and against what, with the strongest other explanation. It may lead to a probe, a test case
  or a row, and not to a category, a weight or a special case, since a category made from one row bends every later
  count. Cases on which a weight, threshold or rule was chosen do not prove it: record which are which. Every named
  pattern carries what would show it wrong. A citation of one that is established needs no count.

## Trigger Checklist

- A plan or milestone has closed.
- Settled doctrine or design rationale stands only in ephemeral artefacts.
- The practice box holds incoming material.
- Field notes, patterns or fitness pressure need convergence work.
- Repeated surprises or corrections suggest a change to a skill, role template, check or code, an ADR, or a governance
  change. They never suggest a new rule: [`author-skills`](../../../.agent/skills/lever-authoring/author-skills/SKILL-CANONICAL.md) says
  where such a requirement goes.
- `.agent/memory/operational/open-questions.md` has more than ten open entries, or the owner asks for it to be drained.
- A pattern spans several field-notes rotations, earlier consolidations keep reporting one family without its deeper
  cause, or the owner asks for historical synthesis.
- Documentation has drifted, or cross-references are stale.
- A class retention window for comms events has passed (step 3a), or the owner opens a plan on the comms corpus.

## Conservation Invariant

Knowledge is to **exist where it does the most good: read at the moment it changes a decision.** That is the skill open
at the act, the PDR that travels, the top of the page the next worker opens. It is the only goal, in every mode.

**What graduates is the insight:** why it matters, what to do, how, and what not to do. The events that taught it stay in
git, since a history of events does not convey the learning. Lessons from what went right graduate as readily as lessons
from what went wrong.

- Fitness results, line counts and buffer sizes are at most a crude noticer. They miss the worst cases: right but buried
  knowledge, a busy page diluted by weak text, a lesson homed where it never fires.
- Never chase a number, trim understanding, or hold back a capture to make a report look better.
- Never offer a softer fitness report as proof, and never use one as a gate.
- Do not rush. This is slow, thoughtful work.

## Limits on a change

- **A text that the human engineer ratified changes only on their recorded word.** Quote that word before a verdict that
  touches the text, and give none against it: a better argument is not enough. Nobody should learn afterwards that a point
  which they had settled was overturned. Any other decision record, accepted or proposed, changes with whoever
  decided it named, and the date. They may overrule any of it.
- **Change the content, sections or cross-references of a file in `.agent/directives/` only while less than 70 per cent
  of the session's context is used,** as measured and not as felt. A full context fills gaps by guessing, and every agent
  reads these files at its start. How it is read, and what follows at 70 or above, is in step 8.
- **Before you archive, replace or retire a file or a store,** ask what stands only there, what depends on it, and
  whether it can still be reached afterwards. Archiving feels like keeping, and can take the only copy
  ([`references/buffers.md`](../../../.agent/skills/knowledge/graduate/references/buffers.md)).

## Mode Contract

Declare one mode at the start.

- **`session-completion`**: the bounded pass at a session's close. It is the mode when a checkpoint's gate sends you
  here, when the owner calls `graduate` while winding down, or when no curation objective is named. Capture fresh
  learning, home what is obvious, and leave the other buffers live, with their next actions said honestly. Never imply
  that all buffers were drained.
- **`dedicated-knowledge-curation`**: the mode when the owner sets a curation goal, speaks of buffers, asks for a
  curation pass, or names fitness pressure as work. Work the buffers item by item toward empty. When the owner starts or
  resumes such a pass ("graduate until done", "consolidate until done", "drain the buffers", "finish the
  consolidation"), read [`references/until-done.md`](../../../.agent/skills/knowledge/graduate/references/until-done.md) in full before the first step. It adds to
  the steps below, and replaces none.

**In either mode, finish extraction before any lesson is placed**
([`references/finish-extraction.md`](../../../.agent/skills/knowledge/graduate/references/finish-extraction.md)).

Read [`ephemeral-to-permanent-homing`](../../../.agent/memory/operational/ephemeral-to-permanent-homing.md) before steps 1, 3,
7 and 10. It holds the table of homes.

## Deferral-honesty

Every deferral, at any step, names a constraint (clock, cost, dependency, owner veto) or a priority trade-off, the
evidence for it, and how a later agent could check that it held
([PDR-026](../../../.agent/practice-core/decision-records/PDR-026-per-session-landing-commitment.md#deferral-honesty-discipline)).
_"Budget consumed"_, _"out of scope"_, _"for later"_, _"next session"_ and _"ran out of time"_ are no reasons.

## Learning Preservation Overrides Fitness Pressure

**Writing knowledge to a shared record is NEVER blocked by a fitness limit**, SOFT, HARD or CRITICAL. This holds for the
field notes, patterns, thread records, repo-continuity, the communication log, conversations,
escalations, claims, and every other surface that records shared state.

When a write would push a file past its target or limit, only two answers are valid:

1. **Write the whole observation, and flag the file** for step 9.
2. **Move mature knowledge out** to a permanent home by the criteria of steps 7a and 7b, because it is ready and not to
   make space.

Never do these:

- Compress, trim or "summarise" the new insight to fit.
- Cut existing entries to make room.
- Skip or put off a capture, a distillation or a graduation because the file is full.
- Keep a fitness report green by starving the loop.

An instance that only exemplifies a clause already homed is recorded as a dated count against that clause, in the pass's
commit message and not in the clause's text, and never as a new paragraph. That is no ground to withhold a lesson: a first instance is still promoted.

## Where the rest is

The rows are in step order. Read the file for your step in full before acting there.

| Read | When |
| --- | --- |
| [`references/finish-extraction.md`](../../../.agent/skills/knowledge/graduate/references/finish-extraction.md) | In either mode, before the first source is read |
| [`references/until-done.md`](../../../.agent/skills/knowledge/graduate/references/until-done.md) | In a dedicated pass, before the first step |
| [`references/buffers.md`](../../../.agent/skills/knowledge/graduate/references/buffers.md) | In a dedicated pass, before the first buffer item. In any mode, before moving, archiving or replacing a buffer source or a range other files point at, or taking an entry out because it is said to have a home. For a discovery-run rescue set |
| [`references/steps-1-3.md`](../../../.agent/skills/knowledge/graduate/references/steps-1-3.md) | At steps 1 to 3: documentation, plans, the sweep of ephemeral surfaces. When a plan is completed, narrowed or superseded |
| [`references/step-3a.md`](../../../.agent/skills/knowledge/graduate/references/step-3a.md) | At step 3a, before a comms event is deleted or archived, or a declared watermark is trusted |
| [`references/steps-4-5a.md`](../../../.agent/skills/knowledge/graduate/references/steps-4-5a.md) | At steps 4 to 5a: the experience audit, reusable lessons, skills read against their use |
| [`references/step-6.md`](../../../.agent/skills/knowledge/graduate/references/step-6.md) | At step 6, when the field notes pass about 500 lines, before extracting or moving them. With `buffers.md` |
| [`references/steps-6a-6b.md`](../../../.agent/skills/knowledge/graduate/references/steps-6a-6b.md) | At step 6a, when historical synthesis is triggered; at 6b, when a continuity surface carries finished history. With `buffers.md` |
| [`references/step-7.md`](../../../.agent/skills/knowledge/graduate/references/step-7.md) | At step 7 (7a, 7b, 7b.1 the open-questions register), before an entry is graduated, deferred or left. Before amending a rule, or writing or amending a skill |
| [`references/steps-7c-7d.md`](../../../.agent/skills/knowledge/graduate/references/steps-7c-7d.md) | At steps 7c and 7d: the thread-register and collaboration-state audits |
| [`references/step-8.md`](../../../.agent/skills/knowledge/graduate/references/step-8.md) | At step 8, and before any edit to the Practice Core, a PDR, a directive or a rule |
| [`references/steps-9-10.md`](../../../.agent/skills/knowledge/graduate/references/steps-9-10.md) | At step 9, when a file is soft, hard or critical or pressure remains after processing; at closure; at step 10, the practice exchange |

## Closeout Proof

Report value and impact:

- the mode;
- what knowledge reached which permanent home, and what behaviour it changes;
- live items and blockers, with any fitness file still worse than soft named as a live signal, and what it points to;
- the verdict: `complete`, `partial slice landed` or `pending`.

`complete` needs each touched piece of knowledge read in its highest-impact home and every drainable buffer item
decided. `partial slice landed` is a verdict of `session-completion` alone: name the live buffers and their next
actions.

The commits and the permanent homes are the record. Report no
before/after counts, no ledger, no fitness table and no provenance pointers.
