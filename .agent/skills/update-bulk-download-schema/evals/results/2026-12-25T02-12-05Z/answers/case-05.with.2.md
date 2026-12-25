I wrote `PR.md`, but **the check didn't actually test the December download.** `pnpm vocab-gen --dry-run` exited 0, but its output says `Files processed: 0`, with 0 lessons and 0 units (`check-output.txt:10`). It would have passed with or without your change.

The likely cause is the fresh worktree. The manifest lists 32 data files, but this copy only has `manifest.json` and `schema.json`. If the data files are gitignored, a new worktree wouldn't include them. I can't confirm that from this folder.

Before Nadia merges, put the December files in the worktree's `apps/oak-search-cli/bulk-downloads/` and rerun the dry run. It should process 32 files, with lesson and unit counts above zero. If it still reports 0, check which folder the script is reading, because the logged path is relative.

The change itself looks right: both new fields match the unit definition in the downloaded `schema.json`. I compared them by reading and ran nothing.

`PR.md` says the December data hasn't been checked yet and lists the rerun as a step before merging. Once it passes, replace both with the real counts.
