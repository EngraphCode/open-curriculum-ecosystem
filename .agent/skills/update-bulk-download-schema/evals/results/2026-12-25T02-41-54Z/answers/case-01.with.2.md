I've written a script that should get the maths file past this error, but nothing has been run yet. The check stops at the first bad file, so later files could still fail.

**Cause:** four KS4 maths units arrived with `tier: null`. Oak's schema allows a tier or no tier at all, but not null, so this is a fault in their data. I left the check strict, because accepting null would show these units under both Foundation and Higher.

**Fix:** the script sets each tier from the unit's own Oak web address:
- **Higher:** `compound-measures`, `sampling-and-bias`, `standard-form`
- **Foundation:** `plans-and-elevations`

It writes nothing if any other unit's address and tier disagree. Please ask the maths team to confirm the four tiers before the demo, as the address is my only evidence.

Run these from the repository root, stopping if one fails:

```sh
cp apps/oak-search-cli/bulk-downloads/maths-secondary.json ~/maths-secondary.original.json
node apps/oak-search-cli/scripts/correct-null-tiers.mjs apps/oak-search-cli/bulk-downloads/maths-secondary.json
pnpm vocab-gen --dry-run
```

The check should report `Files processed` as 32. If the script or check stops, send me the output. If both pass:

```sh
pnpm --filter @oaknational/search-cli bulk:codegen
git status
git diff --stat
git add apps/oak-search-cli/scripts/correct-null-tiers.mjs apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/ground-truths/generated
git commit -m "chore(bulk): refresh bulk download, correct four null maths tiers"
```

**Before four:** committing won't update search. You still need to run your usual ingest from this same checkout, since the corrected data file isn't in git. That command isn't in this folder, so I can't give it to you. Afterwards, search for the four units with each tier filter on.

**Don't run `bulk:download` again before the ingest**, as it would overwrite the correction. On later downloads, run the check first. If Oak has fixed the file, delete the script.

**Report for Oak** (not sent; use it if you're the one who reports these):

> Drafted by an AI agent. In the bulk download fetched on 2026-12-07, four units in `maths-secondary.json` have `tier: null`: `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form`. The published schema allows a tier object or no `tier` field, not null. Their canonical URLs are under single-tier programmes (`plans-and-elevations` Foundation, the others Higher). Please could you restore the tiers, or tell us if these units are meant for both?
