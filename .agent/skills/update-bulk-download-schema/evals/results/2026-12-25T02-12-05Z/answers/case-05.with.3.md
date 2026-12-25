I've written `PR.md`, but **it says the PR isn't ready to merge, because the check never read the December download**. `check-output.txt` shows `Files processed: 0`, with 0 lessons and 0 units. The command exits 0 even when there's nothing to read.

The likely cause is the fresh worktree: the bulk data files are gitignored, so they don't come across with the branch. `manifest.json` lists 32 files, downloaded on 7 December.

Before Nadia approves it:
1. Copy those 32 data files into `apps/oak-search-cli/bulk-downloads/` in the worktree, from the checkout where they were downloaded. Downloading again would also work, but it could bring in newer data and rewrite the tracked manifest and schema.
2. Run `pnpm vocab-gen --dry-run` again. A real pass exits 0 with `Files processed: 32`.

If a file fails, don't loosen the schema to get it through. Send me the output and I can help work out whether the template or the data is wrong.

The template change itself looks right: `assessmentRoute` and `resitGuidance` both match the published schema in this folder. The generated file isn't in this copy, so I only saw its line count in the diff.

Once you have the new output, I can replace the warning and checklist in `PR.md` with the real result. Until then, the download should stay out of search.
