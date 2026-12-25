I've made the edits that should let the maths file through, but nothing has been run yet. The check stops at the first bad file, so others may still fail after this one.

**The cause:** four KS4 units in `maths-secondary.json` arrive with `tier: null`. Oak's published schema doesn't allow that, so this is a fault in the download. The units are `compound-measures`, `sampling-and-bias` and `standard-form` (Higher), and `plans-and-elevations` (Foundation).

**What I changed**
- **`schema-templates-part3.ts`**: the check now accepts a null `tier`, marked as a temporary exception for this fault. Everything else is as strict as before.
- **`unit-tiers.ts`**: a null `tier` would have put these units under both tiers, showing Higher units to Foundation teachers. It now takes the tier from the unit's URL, and stops with an error if the URL has none.

**Commands, from the repository root**

1. Report the fault where your team records upstream faults, using the text below. Then put its reference in the template, replacing `YOUR-REF`:
   ```
   sed -i '' 's|UPSTREAM-REPORT-REF|YOUR-REF|' packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/schema-templates-part3.ts
   ```
2. Look for other code that reads `tier`, as most of it isn't in this folder. Send me any matches outside the two files I edited before you load the data:
   ```
   git grep -nE '\btier\b|tierSchema' -- 'apps/**/*.ts' 'packages/**/*.ts'
   ```
3. Regenerate the schemas, then run the check:
   ```
   pnpm --filter @oaknational/sdk-codegen generate:bulk
   pnpm vocab-gen --dry-run
   ls apps/oak-search-cli/bulk-downloads/*-primary.json apps/oak-search-cli/bulk-downloads/*-secondary.json | wc -l
   ```
   `Files processed` must equal the count on the last line. If another file fails, stop and send me the output.
4. Refresh the generated files, build and test:
   ```
   pnpm --filter @oaknational/search-cli bulk:codegen
   pnpm build
   pnpm test
   git status
   ```
5. Review and commit, including any regenerated files `git status` lists.

**Before four:** committing won't update search by itself. You still need to run your usual load into search, and that command isn't in this folder. Afterwards, filter by Foundation and by Higher, and check that each of the four units appears only under its own tier.

**Report text**

> *Written by an AI agent.* In the bulk download fetched on 2026-12-07, `maths-secondary.json` has `"tier": null` on four units: `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form` (`sequence` 31, 32, 36 and 40). The published schema requires `tier` to be an object, or left out when a unit is taught to both tiers. The canonical URLs place `plans-and-elevations` in Foundation and the other three in Higher. Please supply the correct `tier` objects, or confirm what null is meant to mean.

Once Oak fixes the data, remove `.nullable()` and the URL fallback.
