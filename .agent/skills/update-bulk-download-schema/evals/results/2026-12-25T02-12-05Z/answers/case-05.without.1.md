I've written `PR.md`, but **the check didn't actually test the December download**. `vocab-gen --dry-run` exited 0, but its output says `Files processed: 0`, with 0 units and 0 lessons. The manifest lists 32 data files.

The likely cause is the fresh worktree: if the download files are gitignored, they wouldn't have come across. It could also be the path, since the check looks in the relative `apps/oak-search-cli/bulk-downloads`, while `pnpm --filter` runs from the package folder. I can't confirm either from this copy.

Before Nadia merges, put the December files in the worktree and rerun `pnpm vocab-gen --dry-run`. It should report 32 files and non-zero units and lessons. If it still says 0, look at the path.

The PR description says the download is still unchecked and lists the rerun as a step before merging. Once the rerun passes, replace that with the real counts.

The template change itself looks right: both new fields match the download's `schema.json` in name, type and being optional. I couldn't see the regenerated `bulk-schemas.ts`, only that it gained the same 11 lines in the diff stat.
