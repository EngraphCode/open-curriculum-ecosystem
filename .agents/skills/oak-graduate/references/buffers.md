# Graduate: draining buffers, rescue sets and moving a range

Part of [the `graduate` skill](../SKILL.md). Read this in a dedicated pass, before the first buffer item is
read; in any mode, before any act that moves, renames, archives, parks, supersedes or replaces a buffer source or a
range other files point at, and before an entry is taken out because it is said to have a home; and when a discovery-run
rescue set is intake.

## Drainable Buffer Protocol

**"Empty" means that every item has been decided.** It does not mean archived, made smaller, split, renamed or hidden.

- A buffer is known by its role and not by its name. Split, child, adjacent, dated, windowed, backlog and "shard" files
  count as part of it until their items are decided. The fitness report's **Drainable buffers** group is where the
  inventory starts.
- Never make a new child file of a buffer, for capture, overflow or fitness. New pending graduations go in the one
  register; child files that exist are drained where they are.
- Moving, splitting, archiving, renaming or deleting to change a fitness reading is no curation. An archive made before
  the items were read and homed leaves the buffer undrained.

Once extraction is finished ([`finish-extraction.md`](finish-extraction.md)), take each item in turn: read it,
understand it, route it, and decide:

- `graduated`: its durable home was created or updated. Verify it there.
- `duplicate`: a durable home already says it. Verify it there, by reading the home's section for its meaning: a search
  for the item's own words misses the same thing said in others. **Has it come back in spite of its home,** in several
  rotations or events, or from the owner again? Then its home is not firing. First record that as evidence for the
  doctrine-traction lane
  ([PDR-098](../../../../.agent/practice-core/decision-records/PDR-098-doctrine-traction-firing-detection-response.md);
  `action-time-structural-interrupt-design-space.plan.md`), then remove the instance.
- `rejected`: not worth a home (no longer valid, too thin, superseded), with the reason.
- `carried-forward`: still valid and undecided, with its trigger and next action. This is for an honest handoff in the
  middle of a pass, or for `session-completion`. It never completes a dedicated pass.

These are your reasoning. Write no ledger, note or report of them: the commit and the home are the record
([`permanent-doc-is-the-consolidation-record`](../../../../.agent/rules/permanent-doc-is-the-consolidation-record.md)).

## Pre-Archive Verification Gate

**Before any act that moves, renames, archives, parks, supersedes or replaces a buffer source, or takes an entry out of
it as `graduated` or `duplicate`, read the permanent home and confirm that the substance is there, whole.** A mark that
says "moved" or "homed" is a claim, and not a proof. A rejected entry or a withdrawn question leaves with its reason in
the commit message.

- **First ask what stands only there, what depends on it, and whether it can still be reached afterwards.** A source is
  processed only when every part of its substance has a fate that can be seen: a lasting home, a route still to go, a
  named double, or a named obstacle. A log that says so is not enough, and neither is the move to the archive.
- **A store with no history,** such as a platform's memory, is checked item by item against the homes before it goes. That
  little is found is success, and no reason to go on digging.
- **From something that failed, was wrong or was replaced, save nothing,** unless a piece is proved afresh at the source. A
  false claim from a dead text once entered a plan that the human engineer then ratified.
- An entry that has a home leaves its buffer in the pull request that carries the home, or after that one has merged
  and you have read the home on the default branch. Never before.
- The act conserves knowledge. Never call it a way to make a fitness check pass.

## A buffer too large for one sitting

**Read it whole, in halves, and never sample it.**

1. List its headings. Keep one working table for the buffer in the session's state directory (never a ledger, and never
   another buffer file), with **one row for each bullet**, so that a bullet with no verdict shows. A row holds the
   lesson, the verdict, and the home or the reason.
2. Write the lessons while extracting, and the verdicts when placing: homed, superseded, tracked (it lives in code or a
   plan), released (the state of its day), unhomed, private (the owner's), check. These lead to one of the dispositions
   above, and are none themselves.
3. Test every "unhomed" by a search at the default branch over all of `.agent` and `docs`, less the buffers, archives,
   state, experience, reports and research. Search for short distinctive terms, since phrases wrap and are paraphrased,
   with a term first that you know is there. Then read the likely homes before the verdict stands.
4. Before you write a clause, search for its subject too, which the lesson's own words may not name, and read what the
   rules already say of it.
5. Make the writes by anchored scripts, dry and then applied, on a lane branch. Archive the buffer, by proof, only after
   they have merged.

## Discovery-Run Rescue Sets Are Intake Work-Lists

A corpus-analysis run ([PDR-122](../../../../.agent/practice-core/decision-records/PDR-122-agentic-judgment-pipelines.md))
commits a report and a keep-set (a tier table). They are intake equal to the buffers.

- The report is never edited, and the set is never copied into the field notes. What is drained is kept in the
  disposition workstream of the plan that owns the set.
- Decide each entry as above. A corroborated re-find has come back by definition: apply the check under `duplicate`.
- **Order:** proven-real false kills and cross-regime disagreements, then novel keeps, then corroborated re-finds, whose
  `corroboratedBy` names the home to verify and enrich.
- **Done:** every entry decided, the workstream marked completed, and any stratum that waits for the owner named as
  outside it.

## Sweep pointers into a moved range before moving it

Before the move, in one pass:

1. Search for the file name across `.agent` and `docs`, and mend every hit.
2. Read the moved text's words about itself ("below", "above", "this file", "stays here", "homed here") from the
   reader's new position.
3. Resolve every relative link again from the new directory. Any claim that the bytes are equal must still hold
   afterwards.
4. Sweep the provenance lines in rules and records, and the identity-naming census rows.
5. If a contract stands only in the moved text, home it in a durable surface first.
