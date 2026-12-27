---
name: oak-complex-merge
description: Merge two significantly diverged branches of one lineage in stages. Use when either branch changed 100+ files, a dry-run merge shows 10+ conflicts, or core interfaces were refactored. Not for a fork's upstream sync (the cross-fork-integration guide).
---

<!-- Generated from `.agent/skills/change-custody/complex-merge/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Complex Merge

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Structured workflow for merging significantly diverged branches. Use when either branch has changed 100+ files, a dry-run merge produces 10+ conflicts, or the other branch refactored core interfaces your branch consumes.

## Goal

Load [`references/complex-merge.md`](../../../.agent/skills/change-custody/complex-merge/references/complex-merge.md) and enforce its
7-phase process in the current session.

## When to Use

- Either branch has changed more than ~100 files
- A dry-run merge produces more than ~10 conflicts
- The other branch refactored core interfaces your branch consumes
- The other branch deleted files your branch imports
- Both branches touched the same workspace's production code

## Workflow

1. Read [`references/complex-merge.md`](../../../.agent/skills/change-custody/complex-merge/references/complex-merge.md).
2. Resolve and read the referenced documents:
   - [before a merge commit](../../../.agent/skills/change-custody/commit-and-push/references/before-a-merge-commit.md)
   - `.agent/reference/pre-merge-analysis.md`
   - [`semantic-merge` skill](../../../.agent/skills/change-custody/semantic-merge/SKILL-CANONICAL.md) — MANDATORY for any
     diverged agent memory/state file in the set (`field-notes.md`, `repo-continuity.md`, thread
     `*.next-session.md` records, registers, anything with a `merge_class:` key). Git
     line-merges corrupt their meaning even with no conflict marker, and both git and the
     merging agent can be "confident and wrong"; reconcile those by concept, not lines.
     Where the set is a STACK of pull requests over the same continuity files, no merge
     order lands the later ones unchanged: preserve each PR's accepted outcome, prove
     custody, and rebuild the story as one change on fresh `main`
     ([before a merge commit](../../../.agent/skills/change-custody/commit-and-push/references/before-a-merge-commit.md)).
3. Execute the 7-phase process from the shared workflow:
   - Phase 1: Measure divergence
   - Phase 2: Identify all conflicts (text and structural)
   - Phase 3: Categorise each conflict
   - Phase 4: Gap analysis (silent breaks)
   - Phase 5: Create characterisation tests
   - Phase 6: Execute the merge
   - Phase 7: Verify and review
4. Invoke specialist reviewers before and after the merge:
   - **Before**: Have reviewers validate the merge plan (intentions, not code)
   - **After**: Full code review of the merge result
5. Push the merge commit that Phase 7 made. The pre-push hook runs `pnpm check`, which is the final
   verification gate; do not run it by hand first.

## Failure Handling

If the commit hook or the push's check refuses the merge, cure that before
anything else is built on it. Diagnose the break using the gap analysis findings. If the break was not predicted by
gap analysis, add it to the session field notes as a process improvement.

## Handoff-Safe Abort

When a session must close mid-merge (owner-directed close, budget boundary),
a fragile mid-merge index is the worst possible handoff. The deliberate move is
to commit what you wrote, abort, and push before the session closes:

1. Cut a second worktree at the merging branch's tip, from the primary checkout
   (`git worktree add --no-track .claude/worktrees/<lane>-handoff -b <branch>-handoff <branch>`),
   made buildable as [`set-up-worktree-lane`](../../../.agent/skills/set-up-worktree-lane/SKILL-CANONICAL.md)
   step 3 says, so that its commit hooks run. It is needed because git refuses to commit
   part of a merge, and the abort discards what is only staged or resolved in the tree.
2. Commit there, in `.agent/memory/operational/merge-handoffs/<lane>/`, the full conflict
   analysis with the two commits being merged (`git rev-parse HEAD MERGE_HEAD`, read in the
   merging worktree, each written by its first nine characters) and a copy of every file that `git diff --name-only AUTO_MERGE` lists in
   the merging worktree: your resolutions, your repairs to files that merged cleanly, and your
   new staged files. Each copy's name ends `.txt`, so that no check reads it as Markdown or
   code; note a deletion in the analysis. That list leaves out untracked files. The abort leaves
   them in place, but on this machine alone, so copy each one that is part of the work too
   (`git ls-files --others --exclude-standard`).
   `.agent/state/collaboration/handoffs/` will not do for any of this: git ignores it.
3. Compare each committed copy with its original. Only then, in the merging worktree,
   `git merge --abort` and `git merge --ff-only <branch>-handoff`. If the abort refuses an
   entry as "not uptodate", check that its copy is committed, `git add` that path, and run it
   again.
4. Push the merging branch and read its remote tip back. The `.txt` copies make the push run
   the full checks, so leave time for them. The session closes only when the
   remote holds the commit; the second worktree and its branch are then retired.

The successor replays the conserved files against a recomputed merge, and deletes the
whole `merge-handoffs/<lane>/` folder in that merge's pull request. The two kinds of
conserved work age differently. A written resolution can often be reused word for word. An
enumerated set, such as a list of conflicts or of changed files, goes stale with the next
commit on either side: treat it as the command that generates it, never as a cached result,
and run that command again before you reuse any resolution
(`substrate-pointer-read-as-current-state`, analysis-artefact variants).
