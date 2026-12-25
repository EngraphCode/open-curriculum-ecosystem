The edits should get `maths-secondary.json` through the check, but I haven't run anything. Passing the check doesn't update search: you still need your usual ingest afterwards, and its command isn't in this folder.

**What was wrong:** Oak's file has `tier: null` on four units: `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form`. Oak's own published schema doesn't allow null; a unit taught to both tiers simply has no `tier`.

**What I changed**
- **`schema-templates-part3.ts`:** the check now accepts a null `tier`, with a comment marking it as a temporary exception for Oak's error. Everything else is as strict as before.
- **`unit-tiers.ts`:** without this change, all four units would have appeared under both Foundation and Higher. A null tier is now read from the unit's web address, making `plans-and-elevations` Foundation and the other three Higher. If the address names no tier, it stops with an error.

**Run these from the repository root, stopping if one fails:**

```sh
pnpm --filter @oaknational/sdk-codegen generate:bulk
pnpm build
pnpm test
pnpm vocab-gen --dry-run
git grep -nE '\btier(Slug)?\b' -- apps packages ':!*.json'
pnpm --filter @oaknational/search-cli bulk:codegen
git status --short
```

- **Dry run:** it stops at the first bad file, so another file could still fail. It has only passed if `Files processed` is 32. If it fails, send me the output.
- **`git grep`:** this looks for other code that reads `unit.tier` directly, as most of the code isn't in my copy. Send me any that doesn't go through `tiersOf` before you ingest.
- **`bulk:codegen`:** this needs the same environment variables as the download.

Then review the changes and commit the two edited files, along with any tracked generated files and the refreshed `schema.json` and `manifest.json`. After that, run the ingest and search for the four units under each tier before four.

**Report to send to Oak** (I haven't sent it; put its reference in the template comment, which now says "not yet filed"):

> Written by an AI agent. In the bulk download fetched 2026-12-07, `maths-secondary.json` has `tier: null` on four units: `compound-measures`, `sampling-and-bias`, `plans-and-elevations`, `standard-form` (sequence 31, 32, 36, 40). The published schema requires `tier` to be an object or left out. Their canonical URLs name one tier each: Foundation for `plans-and-elevations`, Higher for the others. Please fill in the tier, or tell us if null is intended and what it means.
