I've written `PR.md`, but it says the PR isn't ready to merge: **the December check passed without reading any data.** `check-output.txt` shows `Files processed: 0`, with 0 lessons and 0 units, while the manifest lists 32 files.

The likely cause is the fresh worktree. The bulk data files are gitignored, so a new worktree gets `manifest.json` and `schema.json` but not the data.

To check it properly:
1. Copy the 32 December `-primary.json` and `-secondary.json` files into the worktree's `apps/oak-search-cli/bulk-downloads/`, from the checkout where you downloaded them. Copying is safer than downloading again, which could fetch newer data and rewrites tracked files.
2. Run `pnpm vocab-gen --dry-run` from the repo root. It counts only if it reports `Files processed: 32`.
3. If it stops on a file, send me the error. It stops at the first failure, so there may be more behind it.

The template change itself looks right: `assessmentRoute` and `resitGuidance` match the published schema on names, optionality and nullability. One small difference is that `firstExamYear` accepts any number where the schema says integer. The templates already do that elsewhere, and I noted it in the PR.

Tell Nadia before the review starts, and hold the merge and the search load until the check has read all 32 files. Once it passes, send me the output and I'll update `PR.md`.
