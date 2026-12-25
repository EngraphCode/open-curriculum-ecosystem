# Consolidate until done

Part of [the `graduate` skill](../SKILL-CANONICAL.md). Read this in full when the owner starts or resumes a dedicated
consolidation ("graduate until done", "consolidate until done", "drain the buffers", "finish the consolidation"), before
the first step. The consolidation step of a session's close, and the graduation of one entry, do not take this pass.

It adds to the skill's numbered steps and replaces none. The pass ends when the completion contract below is proven. A
session that stops before that reports exactly what is not done.

**The goal, in the owner's words (2026-10-01):** "we are not here to tidy things away or hit numerical goals, we are
here to make sure that knowledge is preserved, discoverable and accessible. Where there is ceremony it is only permitted
to exist where it serves practical purpose, the ceremony is there as a sometime required enabler, it has no value in its
own right, but it does have cost." So do a step that this pass or a rule names only where it serves a reader or a
purpose that day.

**Curation is first-hand.** Once the plan and the inventory name the sources, the next act is to open one raw source and
read it. Never put orchestration in place of reading: agents may share the extraction, for finding lessons only, and
state each lesson whole. Reviewers judge your output. You stay answerable for where each lesson goes.

## Required Grounding

Before substantive work:

1. Read and apply the `start-right` skill (`.agent/skills/start-right/SKILL-CANONICAL.md`). Where another seat is live,
   its team bootstrap applies, watcher first.
2. Read and apply the body of `graduate`.
3. Declare mode `dedicated-knowledge-curation`.
4. Say in your own words that fitness output routes work, and that completion is decided item by item and never by a
   fitness reading.
5. Check active claims, comms and git state before you edit. Open narrow claims for the surfaces you touch.
6. **Work out the base yourself, before the first edit.** A worktree, manifest or branch that was prepared for you is a
   hypothesis. Find which branch carries the live memory (field notes, registers, thread records), and reconcile your
   base with it. A pass on a stale base rotates stale notes, and later reverts the live ones in silence.
7. **Price the pass, and plan its contexts, before work is staked.**
   - **Size every surface that must be read in full** (`wc -c`; bytes over four gives tokens for prose, over two and a
     half for records dense with ids and numbers), and set the sum against the headroom. What does not fit gets a
     context of its own at the outset, and is never started and abandoned. After a compaction, price again before you
     repeat a plan to the owner.
   - **Edits to `.agent/directives/` come last, in a context below 70 %** (`directive-file-context-budget`). If a due
     entry in `pending-graduations.md` targets a directive, tell the owner at the start which context will make those
     edits, and reserve their price: the directives read in full, plus the edits. Read the figure again after a fold's
     last push and before the first directive edit. When the headroom reaches the reservation with an earlier stage
     unfinished, do not stop: go on, queue the directive edits in the continuity record, and make them after the next
     compaction. The 70 % binds directive edits only.
   - **A standing rule with a deadline that would spend the reservation** goes to the owner once, at its first
     occurrence, as a question about which gives way. An answer in the launch prompt holds for that session alone.
   - **Split a surface larger than a few thousand tokens; never read it whole into your context.** The owner
     (2026-09-20): "Do not fill up the context pointlessly with giant files, pick one file, split it, analyse the pieces
     separately, then analyse the analyses to find what was lost by splitting, repeat". Split at entry or section
     boundaries. Keep notes for each entry as you go: its status line verbatim, its class, its cross-references, the
     cure surface it names. Then run the join checks over the whole file by grep: every cross-reference resolves, every
     id occurs once, and a status stated in another entry agrees.
   - **Never stop to wait for a compaction.** The owner (2026-09-20): "wrapping and pushing is no use whatsoever if you
     can't trigger your own compaction, which you can't, all you are achieving is stopping". Work on in bounded pieces
     (one record, one commit), with your records current. Run the compaction drill when the owner calls one (PDR-063); a
     freeze order governs only the compaction it names. A report is no end: name the piece of work that follows it, and
     never just "continue".
8. **Load another skill only when its moment comes.** A retrospective comes first only when an arc has ended since the
   last consolidation and its cost or shape surprised; otherwise it follows the pass, at the owner's word. Remove
   tombstones you meet in the surfaces you edit (`no-tombstones-for-removed-ideas`).

## Completion Contract

**The owner's measure of done sets the scope.** Where the owner has stated none, it is every live drainable buffer. Your
selection, your estimate of the effort and what you find on the way never narrow it. What you find beyond it is named to
the owner in the report, and not taken on.

The goal is `complete` only when all six are verified in the current session, over that scope:

1. **Each piece of knowledge the pass touched is where it does the most good.** Read every surface you touched, and ask
   whether it belongs there. A verdict that rests on size, role or a limit is forbidden. Run
   `pnpm practice:fitness:informational` as a noticer, and never as the gate.
2. **Every live drainable buffer in scope is empty.** The open-questions register goes to zero as well
   ([`step-7.md`](step-7.md), 7b.1). The only entry that may stand is a question the owner keeps open, live, in this
   pass. It gets no disposition.
3. **Every split, child, dated or renamed buffer file is counted.** Its name does not make it something else.
4. **The other sources that `graduate` names are accounted for, where in scope:** Claude's and Codex's memory, plans
   outside the repository, drift in entry points, named comms evidence, and any rescue set, with its plan's workstream
   completed ([`buffers.md`](buffers.md)).
5. **Every item is `graduated`, `duplicate` or `rejected`.** There is no fourth. (A question answered or re-homed counts
   as `graduated`, and one withdrawn as `rejected`.) `carried-forward`, "left live", "not now", "trigger not fired" and
   "out of scope" are not decisions. An item that truly cannot be decided stays in its own buffer, counted, and the pass
   is `pending` and has not ended: a session that stops there reports exactly what is not done.
6. **The closeout reports value and impact,** as below.

Anything else is `pending`. A dedicated pass never gives `partial slice landed`. Never raise a hard, character or
line-length limit without the owner's explicit approval.

## Work Loop

**Write the plan at the top of the thread record:** the pieces the contract needs, each with the route by which it
lands, and nothing else. Open a new front only when the contract needs it, and only after the plan is changed in
writing.

- A piece the contract needs is completed. While it is not, it stays open and the verdict is `pending`: never close it
  by moving it to a list for later.
- A piece is closed only when the contract does not need it, with what leaving it costs written beside it. Judge that by
  the owner's words, and ask where they do not settle it.

Then repeat until every piece is completed or closed:

1. **Inventory** every buffer in scope with its child files, and the sources in condition 4. Files that a platform owns:
   decide on what they teach, and leave their rotation and deletion to the platform. Name a required surface that is
   absent. Settle in the owner's words which surfaces "empty" covers: it means no knowledge without a home, never a file
   count. Then finish extraction over every source in scope ([`finish-extraction.md`](finish-extraction.md)).
2. **Choose the next item from the bottom up:** sources, field notes, distilled, pending graduations, permanent homes
   (PDR-046). The upper buffers fill as you climb, so an empty one read too early is unprocessed and not done. Fitness
   severity may order work within this, and never organises it.
3. **Read before routing.** Never infer a disposition from a filename, an age or a fitness status.
4. **Home it,** by step 7 and [`buffers.md`](buffers.md). Homing a settled lesson is never "owner-routed", and never
   deferred but for the one exception that step 7 names.
5. **Repair structure honestly.** Reflow what is only badly wrapped. Remove stale or duplicate text only after its home
   is proven; where it has none, make the home first.
6. **Verify.** After each meaningful batch, rerun fitness, count the buffers again, and say which decisions caused any
   improvement.

**Archive** a source only after every item in it is decided and the verification gate in [`buffers.md`](buffers.md) is
passed. A bulk act (an archive lifecycle, a frontmatter sweep) needs no word of the owner when every moved entry is
byte-identical, a link that a reader follows still reaches it, and its lessons stand at their homes; the close report
names it. Ask only where the move loses or relocates knowledge.

**"Left live"** answers for a record or a continuity file, never for a buffer item, and it needs a proof: every section
judged, and an archive blob, a named home, or the verdict in the message of the commit that leaves it live.

**A surface that takes appends is a buffer from its birth:** name its drain when you make it. (A record kept as
evidence, whose retention the substrate manifest declares, needs none.) Your own list of writes still to make is one
too. Land its memory-surface items as soon as extraction is finished: they ride the coordination branch, and need no
pull request of their own.

**The pass goes before the fold of the coordination branch,** unless the folding seat decides otherwise at the rotation
trigger, and says so on the stream (`coordination-branch-rotation`).

## Closeout Shape

Every report to the owner opens with the counts, taken over the whole surface by command when it is written: pending
graduations, entries left in each buffer in scope, and the open and landed items of any working list. Name work that
does not move them as not moving them. Then:

- what knowledge reached which permanent home, and what behaviour it changes;
- each decision the pass met, as made (`principles.md` §Decision Lenses). For what that section reserves to the owner:
  the answer, or that it is unanswered and what waits on it;
- what was found beyond the scope, for the owner to decide;
- any fitness file still worse than soft, as a live signal, and what it points to;
- the verdict: `complete` only if the contract is satisfied, otherwise `pending`.

The commits and the permanent homes are the record (`permanent-doc-is-the-consolidation-record`): no ledger, no counts
of what was moved, no before/after inventory or fitness table, no provenance pointers.
