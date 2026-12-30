# Graduate: step 7, graduating settled content

Part of [the `graduate` skill](../SKILL.md). Read this at step 7, before any entry is graduated, deferred or
left in the field notes: 7a the ADR and PDR scan, 7b the outcomes, 7b.1 the open-questions register; and before a rule
is amended, or a skill is written or amended.

7. **Graduate settled content.** This is the enforce edge of the loop (ADR-131, ADR-150), and the point of the pass.

   **Homing a settled lesson is never deferred.** "Owner-routed", "owner-gated" and "for a later session" are valid only
   for a **decision** that is the owner's to make (a verdict, a product scope), never for writing down a lesson that is
   already settled. Where one note holds both, the decision waits and the lesson goes home now. The one exception is a
   home that an **active thread is changing right now**: defer to that thread, and search the plans as well as the
   register for it before you write a separate artefact. A stable surface, such as a PDR or a governance doc, is never
   "mid-flight".

   **Build the catch in, before you write another sentence.** Where watchfulness caught a fault, make a check that
   refuses, or state that is worked out, and not a sharper reminder: what needs constant attention to stay right is not
   finished.
   - Would a weaker model comply without recalling the lesson? If not, build the gate, check, seam or template field that
     makes it the default.
   - If an agent went wrong although the text was there, the text has failed: build a check, by the route of
     [PDR-098](../../../../.agent/practice-core/decision-records/PDR-098-doctrine-traction-firing-detection-response.md). If a
     claim that carried its source still misled, the cure goes on the side of the one who receives it.
   - "The human engineer always wants X" is a question of where the system itself should say X, and no fact about them to file.

   **Take the local facts out.** A note says what is true of one checkout: which bot pushes, which credential, which
   model, what a branch is called. A tracked page says what is true of every checkout (`principles.md` §Any User, Any
   Machine).
   - Name the role and the route: "the default branch", "the most capable model available". The local fact goes to
     untracked configuration or the operator profile.
   - Test: is the sentence true and useful for somebody who cloned the repository into another organisation, with no bot
     and other tools?
   - A dated record of what happened in one checkout is no guidance, and stays as written.
   - The home says what to do in its own words. The owner's exact words, with their date, stay in the record that
     holds them; only a home that is itself a record (a decision record, a page of rulings) carries them exactly.
     Before an entry or a passage that quotes them is removed, name the live record that holds them whole. If there is
     none, leave the quotation where it is and say so: it may be private, so do not copy it. The home says so when they were given in another repository. A seat's reading is never written as the owner's. A
     home says no more than its sources, taken together, support.

   **Inputs:**
   - `.agent/memory/active/field-notes.md`.
   - [`pending-graduations.md`](../../../../.agent/memory/operational/pending-graduations.md). Items `due` or `overdue` come
     first; for a `pending` one, see whether its trigger has fired. One that has lingered is `overdue`. **Every item is
     decided in the pass:** graduated, rejected, or confirmed a duplicate. The landed artefact and the commit record it.
   - [`open-questions.md`](../../../../.agent/memory/operational/open-questions.md), at 7b.1. These are no candidates for
     graduation.

   **7a. Scan for ADR-shaped and PDR-shaped doctrine,** before 7b. Ask of every field note in the pass's scope:

   | | ADR | PDR |
   | --- | --- | --- |
   | It names | An architectural constraint, trade-off or boundary | A decision about how the Practice itself works |
   | Who would derive it again without a record | The next contributor to this repo | The next repo that takes the Practice Core (PDR-019) |
   | It has no home yet in | An ADR, governance doc or README | A PDR or the trinity |

   Either must also be **settled**: validated by implementation, or by surviving one later session uncorrected, or by an
   owner correction. Any one is enough, and a first instance is not held back for a second. Governance shaped like a
   pattern is a PDR with `pdr_kind: pattern` (PDR-007).

   Write the ADR and PDR candidates in the session's own record, with one line of justification each; where there is
   none, say so. What waits for the user's answer is not written in the session's record: it goes on its card as it is
   found. **Never leave such doctrine unpromoted in silence.**
   - **PDRs, in a dedicated pass:** the seat that [step 8](step-8.md), item 3, names writes them on best effort. The
     close report lists what was written, for the owner to read, and is no approval gate (PDR-104).
   - **ADRs, and everything in any other pass:** the user decides whether each is promoted, sent elsewhere or left.
     Each candidate goes to them on a card of its own, as it is found: one decision, with your recommendation, as
     `.agent/skills/start-right/references/putting-a-question.md` says. Never ask by a list, the session's own
     record included.

   **7b. Decide each field note in the pass's scope,** whatever an earlier pass said of it. Is it stable (not contradicted
   by recent work)? Has it a home now?
   - **It has a home:** write the home first, then remove the note. Before the passage lands, read it against the home's
     other sections and against every rule it cites, for a contradiction.
   - **It is dropped:** it is wrong, spent, or already whole in its home. The commit message says which.
   - **It stays:** it is not yet stable, or its home has still to be made. A stable lesson with no home is a finding:
     classify it again, or make the missing home. A line `Waits for` under its heading says what it waits for: something
     that will happen, never a date.
   - **It goes to the register:** it is settled and its home is known, but that home cannot be written in this pass.
     Write the entry in `pending-graduations.md`, then remove the note.

   "Stable and useful enough to place" is the bar. Pressure on the target file never defers a graduation. The homes are
   in [`ephemeral-to-permanent-homing.md`](../../../../.agent/memory/operational/ephemeral-to-permanent-homing.md). Where that
   table names a rule file, it means the skill or the page that holds its content now. Beside them:
   - tooling goes to `docs/engineering/build-system.md` or its equivalent;
   - a principle of the Practice itself goes to a PDR, or to `practice.md` §Meta-Principles when it is intrinsic to the
     Practice's structure;
   - a recurring named idea goes in as a `candidate` or `working` concept node (ADR-221, PDR-134), and the curator role
     keeps the scheme.

   When a home is in doubt, run the homing questions of PDR-134.

   **The directives, the rules and the Practice Core, its PDRs included, are edited only by the seat that [step
   8](step-8.md), item 3, names.** Read that item before you touch one, and for how any other seat hands the lesson
   over. A structural change of the Core needs the user's approval.

   **7b.1. Drain the open-questions register.** For every entry whose `Status` begins with `open`:
   - **answered:** a durable artefact or repo evidence settles it. Write the answer into its permanent home if it is not
     there, verify it there, then remove the entry.
   - **withdrawn:** overtaken by events. Remove it, with a one-line reason in the commit message.
   - **open:** only while a named constraint prevents an answer, recorded with deferral-honesty.

   **In a dedicated pass the register goes to zero** (the owner's directive). Every entry is answered, withdrawn,
   re-homed into the artefact that owns it, or **explicitly kept open by the user, live, in this pass**. An agent's own
   `open` does not do, and neither does a recorded `keep-open granted by user, <date>`: that is a claim to check with
   the owner again, never standing authority. Ask with `AskUserQuestion`. A question that will live long is better
   re-homed (a plan, a PDR's open questions, a thread record).

   Make no pending-graduations entry of a question unless it has become a candidate doctrine, ADR or PDR. Where both
   surfaces matter, cross-link.

   **Rules and skills.** No new rule is written. Before you write or amend a skill, read and apply
   [`author-skills`](../../../../.agent/skills/lever-authoring/author-skills/SKILL-CANONICAL.md). Every amended rule MUST cite, at its
   top, the ADRs or PDRs it carries out; a rule on Practice governance needs only the PDR. A new or amended skill SHOULD
   cite its own. Before you write guidance against a habit, search the tools and scripts that act for agents for the
   same habit, and mend them in the same change.
