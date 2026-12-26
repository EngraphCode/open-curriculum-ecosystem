# Graduate: step 8, the Practice Core read against current practice

Part of [the `graduate` skill](../SKILL.md). Read this at step 8, before any amendment to the Practice Core or
a PDR is proposed or applied, and before a directive or a rule is edited.

8. **Read the Practice Core against current practice.** Step 7 moves new knowledge in. This step asks whether what
   stands there is still true.

   1. **Go through every Core surface** under `.agent/practice-core/`: the trinity (`practice.md`,
      `practice-lineage.md`, `practice-bootstrap.md`), `README.md`, `index.md`, `practice-verification.md`,
      `CHANGELOG.md` and every PDR in `decision-records/`. Does recent work, the rotated field notes or a graduated PDR
      do one of these?
      - **Contradict** it: update the Core, or reject the session's evidence with a written reason.
      - **Extend** it: amend the existing surface, and make no new document.
      - **Refine** it: edit it in place.
      - **Supersede** it: a PDR gets `Status: Superseded by <Core section>` or `Superseded in part by PDR-NNN`, and is
        not deleted; a trinity section is rewritten with a reference to what replaces it.
      - **Drift** from it: does the trinity still say how work happens, the templates which stack we use, a PDR's Notes
        what this repo is? Drift is commoner than contradiction, and shows only to a deliberate look.
   2. **Give the user a numbered list:** the surface, the kind of change, and one sentence with the evidence and the
      proposed amendment.
   3. **Who edits, and with whose consent.**
      - **Only a Coordinator edits these files or, where none runs, a solo session with the owner's permission. Never a
        sub-agent,** in any pass
        ([PDR-003](../../../../.agent/practice-core/decision-records/PDR-003-sub-agent-protection-of-foundational-practice-docs.md)).
        [The words that every editing sub-agent carries](../../../../.agent/sub-agents/components/behaviours/foundational-files.md) list them: the
        whole Practice Core with its PDRs, the directives and the rules among them.
      - **In a dedicated pass** that seat writes on best effort, and the owner does NOT approve each amendment
        beforehand
        ([PDR-104](../../../../.agent/practice-core/decision-records/PDR-104-best-effort-doctrine-authoring-in-consolidation.md)).
        **In any other pass** a substantive edit needs the owner's consent in the loop. In either, an edit that only
        records a ruling of the owner's, or corrects a fact, has that consent, and is listed to the owner after it
        merges.
      - **Before it edits,** a Coordinator looks for the same file or subject in the other lanes and the open pull
        requests (`.agent/sub-agents/roles.md`, Routing, "Two Coordinators, one foundational file"). It takes care with
        dense Core text, and consults.
      - **A seat that may not edit hands the lesson over in the same pass.** A sub-agent puts it in its report to the
        seat that started it, as `PRACTICE-CORE-FINDING: <description>`. Any other seat puts it to its Coordinator in a
        message of its own or, where none runs, to the owner, whom a solo session may ask for the permission.
      - **The lesson's entry stays in its buffer until the change stands in its home.**
      - The review is the PDR-101 graduation quorum and the ordinary reviewers: does the doctrine hold up?
      - These still need their own leave: a merge, a plan promotion, a Sonar authorisation, `--no-verify`, a raised
        fitness limit. So does a structural change of the Core (a new section or directory, a reorganisation, a new kind
        of artefact): it is proposed as a PDR, and needs the user's approval.
   4. **Apply amendments as diffs,** and put a short summary of a substantive one in the Core's `CHANGELOG.md`.

   **Nothing qualifies?** Say so and move on, but only after the review.

   **More than three Core amendments in one pass?** Ask: is validation keeping pace, and has a recent Core change been
   reverted, churned or contradicted? The answer decides whether to pause and stabilise, never the count (PDR-099).
   Record a pause in `.agent/memory/active/field-notes.md`, so that the next session keeps to it.
