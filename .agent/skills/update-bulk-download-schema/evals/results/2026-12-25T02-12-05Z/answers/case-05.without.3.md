I wrote `PR.md`, but **the check didn't actually test the December download**. `pnpm vocab-gen --dry-run` exited 0, but its output says `Files processed: 0`, with 0 units and 0 lessons (`check-output.txt:10`). The manifest lists 32 files.

The fresh worktree may be the cause. If the data files aren't tracked in git, they wouldn't have come across from your main checkout. The other possibility is the path: the log shows the relative path `apps/oak-search-cli/bulk-downloads`, while the script runs through `pnpm --filter`, which starts it in the package folder. I can't tell which it is from this copy.

**Before merging:** make the December files available in the worktree, or fix the path, then rerun the dry run. Check that it processes a non-zero number of files with no schema errors. Hold off putting the download into search until then.

The two fields, `assessmentRoute` and `resitGuidance`, do line up with the download's `schema.json`, and `generate:bulk` exited 0. That still doesn't show that the real data passes.

The PR description tells Nadia the December check is still outstanding and lists the rerun as a step before merging. Once you have a real run, send me the output and I'll update that section.
