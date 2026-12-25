Use **`oak-complex-merge`** (`/oak-author-skills-evals:oak-complex-merge`). It merges two significantly diverged branches of the same lineage in stages.

It's meant for cases where at least one of these is true:
- either branch changed 100+ files
- a dry-run merge shows 10+ conflicts
- core interfaces were refactored

If none of those apply, a plain `git merge` is probably enough.

Two cases need something else:
- **Agent memory or state files** (field notes, `distilled.md`, thread records, registers): use `oak-semantic-merge`, which reconciles concepts rather than lines. If your branches contain both code and these files, use it for just those files.
- **Syncing a fork with its upstream**: `oak-complex-merge` excludes this and points to the cross-fork-integration guide instead.

If you'd like me to start the merge, tell me the two branch names and which one is the target.
