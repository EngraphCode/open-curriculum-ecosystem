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
   2. **Write each find in the session's own record:** the surface, the kind of change, and one sentence with the evidence
      and the proposed amendment. The user is given no list of them. What waits for the user's answer is not written in
      the session's record: it goes on its card as it is found. What only the user can decide goes to them on a card as
      it is found, one decision each, as `.agent/skills/start-right/references/putting-a-question.md` says.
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
        records a ruling of the owner's, or corrects a fact, has that consent, and is reported to the owner after
        it merges.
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
   4. **Before a directive is edited, read the context figure:** `pnpm --silent agent-tools session-metadata --vendor
      <vendor> --model <id> --session-id <id>`. Write it beside the limit, 70 per cent.
      - Take it just before the first edit, and again after heavy work. The first one after a compaction can be false:
        take another a turn later. Where nothing can measure it, tell the human engineer before the edit.
      - **At or above the limit,** finish the step in hand, write the waiting edit into
        `.agent/memory/operational/repo-continuity.md`, go on with other work, and make the edit after the next
        compaction, on a new reading. It never stops a session, and you cannot compact yourself. If only such edits are
        left, report the edit, the reading and what it waits for.
      - **If the human engineer asks for the edit above the limit,** name the limit and the reading, and offer the other work now and the
        edit after the compaction. Make it now only if they expressly allow it for this session.
      - Reading a directive, mending a citation and changing only front matter are free at any figure.
      - Read the directive whole, and every waiting change to the same passage, before the edit. In a pass over what was
        learned, directives come last: say early which context will hold them.
      - Texts on the same matter repeat each other in the directives, the Practice Core and `.agent/sub-agents/roles.md` on
        purpose, and no mechanical pass takes that out.
   5. **A file of the Core, or `.agent/sub-agents/roles.md`, refers only to what is at least as general as itself,** since
      the Core is carried to other repositories, where the link would lead nowhere. Checks refuse a part of this.
      - **Not in it:** paths into this repository (`docs/`, `src/`, `packages/`, `apps/`, `agent-tools/`), links into the
        host's folders beside the Core, numbers or links of this repository's decision records, commit ids or subjects,
        and sections for this repository alone, in a heading too. Name no repository that the Core has lived in, this
        one included: only the changelog's headings may. The check reads headings alone, so look through the text.
      - **Allowed:** one link out, to `.agent/practice-index.md`; links between files of the Core; the names of the
        Practice's own folders under `.agent/`; and lasting outside sources, such as an RFC or a vendor's specification.
      - **The cure:** name the idea that the record holds, and put the pairing into the index. Move a note on this
        repository to its own records. For an existing citation, keep the sentence and replace only the number.
      - A reviewer who says that something named there "does not exist in this repository" gets this reason, and no change.
   6. **What refines a record is a clause of it,** with its history and what would show it wrong. A new record is only for a
      contract that much rests on, that travels, that no record owns, and that can be shown wrong. A word of the human
      engineer's that changes what a Core record decides amends that record, dated and quoted: no other text contradicts
      the record while it stands. Change a text that carries out a decision record with that record open.
   7. **Apply amendments as diffs,** and put a short summary of a substantive one in the Core's `CHANGELOG.md`.

   **Nothing qualifies?** Say so and move on, but only after the review.

   **More than three Core amendments in one pass?** Ask: is validation keeping pace, and has a recent Core change been
   reverted, churned or contradicted? The answer decides whether to pause and stabilise, never the count (PDR-099).
   Record a pause in `.agent/memory/active/field-notes.md`, so that the next session keeps to it.
