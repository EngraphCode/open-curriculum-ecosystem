---
prompt_id: complex-merge
title: "Complex Merge"
type: workflow
status: active
last_updated: 2026-03-31
---

# Complex Merge Workflow

Structured process for merging significantly diverged branches. This workflow
wraps the [Pre-Merge Divergence Analysis](../../../../.agent/reference/pre-merge-analysis.md)
guide into an agent-executable process, and adds the operational patterns that
find what conflict resolution alone does not show.

## Prerequisites

Read these documents before starting:

- [Before a merge commit](../../../../.agent/skills/change-custody/commit-and-push/references/before-a-merge-commit.md)
- `.agent/reference/pre-merge-analysis.md`
- `.agent/directives/principles.md` (TDD, fail-fast, no compatibility layers)

## Phase 1: Measure the Divergence

```bash
git fetch origin main
git merge-base HEAD origin/main
git rev-list HEAD..origin/main --count   # commits behind
git rev-list origin/main..HEAD --count   # commits ahead
git diff --shortstat origin/main...HEAD  # what your branch changed since the fork
git diff --shortstat HEAD...origin/main  # what the other branch changed since the fork
```

Three dots compare from the fork point; two dots would compare the tips and mix
the two sides. Record the scale. This determines the level of rigour needed for
subsequent phases.

## Phase 2: Identify All Conflicts

### 2a. Text conflicts (dry-run merge)

First run `git rev-parse -q --verify MERGE_HEAD`. If it prints an id, a merge is
already open: skip this block, which would discard its resolutions, and continue
at Phase 6, [Resolution order](#resolution-order).

```bash
git merge --no-commit --no-ff origin/main 2>&1
git diff --name-only --diff-filter=U
git merge --abort
```

### 2b. Files changed on both sides

```bash
comm -12 <(git diff --name-only --no-renames origin/main...HEAD | sort) \
  <(git diff --name-only --no-renames HEAD...origin/main | sort)
```

Files in the intersection are the risk zone.

### 2c. Deleted-file cascade analysis

```bash
git diff --name-only --no-renames --diff-filter=D HEAD...origin/main
```

This lists every path the other branch removed since the fork. `--no-renames` keeps
the old path of a moved file in the list, since an import of it breaks too. For each
one, grep your branch for imports, by the file's name without its extension: an import
of `x.ts` is written `x.js`.

### 2d. Add/add collision detection

Check for ADRs, plan files, or generated files where both branches used the
same number or path for different content.

## Phase 3: Categorise Every Conflict

Assign each conflicting file to: **Trivial** (one side only), **Mechanical**
(different hunks), **Semantic** (same logic, different changes), **Modify/delete**,
or **Structural**.

Record the categorisation in a plan or session document.

## Phase 4: Gap Analysis — Find Silent Breaks

This is the most critical phase. Text conflict resolution catches half the
problems. The other half are auto-merged files that break when combined.

### 4a. Deleted-file import cascades

For every path listed in 2c, grep your branch for imports as 2c says. Any match
is a type-check failure after merge.

### 4b. Signature mismatches in auto-merged files

When the other branch changed a function signature in a file your branch didn't
touch, Git auto-merges their version. Your callers still use the old signature.

**Pattern**: List functions the other branch changed → check if your branch
calls any of them → verify call sites match the new signature.

### 4c. Required parameter additions

If your branch adds a required parameter to a shared interface, every caller
in the other branch's new files will fail type-check.

### 4d. Observability gap analysis

Trace wrapping mechanisms (Sentry spans, structured logging) across all protocol
surfaces (HTTP, MCP, SDK). If the other branch added observability wrappers
to handlers, verify that your branch's new handlers also have them — auto-merge
will not add wrappers to files that only exist on your branch.

### 4e. Call-chain contract verification

For each auto-merged file, verify that callers match the post-merge function
signatures. The pattern: "this file auto-merged from main, but my branch calls
functions in it with the old signature."

### 4f. Premise cascades in prose

Sweep the documents and plans for statements that the other branch has made
false, as §4i of the [guide](../../../../.agent/reference/pre-merge-analysis.md) says.
This is done at any size of merge.

## Phase 5: Create Characterisation Tests

Before starting the merge, write tests at the **integration seams** — points
where your code meets code the other branch changed:

- Parameter threading (e.g. observability passed to handlers)
- Wrapper application (e.g. tool handlers wrapped with observability)
- Boundary behaviour that depends on both branches' code

Commit characterisation tests **before** the merge so they exist on both sides
of the merge commit.

## Phase 6: Execute the Merge

### Pre-review step

Before the merge command, have specialist reviewers validate the merge plan:

- Describe what you intend to do, the conflict categorisation, and gap analysis
- Reviewers can identify missing risks before any code changes

### The merge

Once the review's findings are settled, start the actual git merge operation:

```bash
git merge --no-commit --no-ff origin/main
```

Resolve conflicts inside that in-progress merge. Do not reproduce the content
by copying files, cherry-picking the other branch, or committing a hand-built
single-parent snapshot. The merge commit itself is part of the artefact because
Git's parent links, merge-base calculations, and future conflict resolution
depend on it. The merge stays open, with nothing committed, until Phase 7 step 4.

### Resolution order

1. Trivial and structural conflicts — fast, clears noise
2. Mechanical conflicts — accept both hunks
3. Semantic conflicts in dependency order — start with the keystone file
4. Test file conflicts — after production code is correct
5. Non-conflicting adaptations — auto-merged files needing new parameters
6. Stale file cleanup — delete files, fix imports, renumber collisions
7. Regenerate lockfile — `pnpm install`

### Concrete wrapping pattern

When the other branch added observability or auth wrappers, do not just "add
the parameter". Wrap the handler body in the same pattern used by existing
handlers. Read the other branch's wrapped handlers for the canonical pattern.

## Phase 7: Verify and Review

1. Characterisation tests, by their own files — confirms your branch's wiring survived
2. Run no gate by hand, type-check, lint and the whole test run included: the push hook's
   `pnpm check` and CI are the verdict on the merge, and nothing merges until they are
   green. The reviewers read once step 1 is green. The commit hook runs no type-check and
   no tests, so until the push nothing has checked the merge: push before you build on it.
   Where no push is coming yet and a decision or further work rests on a check, run by hand
   the checks that decide it, and no others
3. Invoke specialist reviewers on the merge result
4. Commit the merge. First read
   [`commit-and-push`'s page on merge commits](../../../../.agent/skills/change-custody/commit-and-push/references/before-a-merge-commit.md). Stage by
   path every fix made since the conflicts were resolved, then read:

   ```bash
   git rev-parse HEAD MERGE_HEAD   # the two commits that will be the parents
   git diff --name-only            # lists no conflict and no fix of yours
   git diff --cached --check       # reports no leftover conflict marker
   git status --short              # every staged path belongs to the merge
   ```

   Leave unrelated unstaged or untracked files alone, and stage any `??` file
   that is your fix. If an unrelated path is staged, stop: the commit would take
   it. If `MERGE_HEAD` does not resolve, stop: the merge is no longer open, and a
   commit now would have one parent. Otherwise run `git commit -F <message-file>`
   with no path, since git refuses to commit part of a merge
5. Verify merge topology: `git log -1 --format=%P` prints the same two ids, in
   that order, and `git merge-base --is-ancestor <the MERGE_HEAD id> HEAD` exits 0

## Post-Merge

Write session learnings to the field notes:

- Merge patterns that worked well
- Surprises from auto-merge behaviour
- Time sinks and what could have been done faster
- Gap analysis predictions that caught real breaks
- Breaks that gap analysis missed

## References

- [Before a merge commit](../../../../.agent/skills/change-custody/commit-and-push/references/before-a-merge-commit.md) — what every merge asks
- `.agent/reference/pre-merge-analysis.md` — detailed guide
