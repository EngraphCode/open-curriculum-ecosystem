I've written `PR.md`, but **the check didn't test the December download**. `vocab-gen --dry-run` exited 0, but its output says `Files processed: 0`, with 0 lessons and 0 units. No real data has been through the new schema yet.

The likely cause is the fresh worktree. If the large download files aren't tracked in git, only `manifest.json` and `schema.json` would have come across. I can't confirm that from this folder, which has those two but none of the 32 data files the manifest lists.

Before Nadia merges, put the December files in the worktree's `apps/oak-search-cli/bulk-downloads` and re-run `pnpm vocab-gen --dry-run`. It should report a non-zero file count that matches the download. If it still says 0, check the path: the log shows a relative one, `apps/oak-search-cli/bulk-downloads`, which may be resolving from the wrong directory.

The two fields in the template, `assessmentRoute` and `resitGuidance`, do match the download's `schema.json`. The PR says the December check is still to do and lists the re-run as a pre-merge step. Once it passes, send me the output and I'll update that section.
