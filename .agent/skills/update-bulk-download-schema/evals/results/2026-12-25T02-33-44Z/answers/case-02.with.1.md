I've fixed the fault that stopped the maths file, but nothing has been run yet. Passing the check also won't update search: the new units still have to be loaded into it before four.

**Cause:** the four failing units (compound measures, sampling and bias, plans and elevations, standard form) have `tier: null`. Oak's published schema allows this and says it means the unit is taught to both tiers. Our check only allowed the tier to be present or left out, so our template was wrong, not the data.

**Change:** in `schema-templates-part3.ts`, `tier` now also accepts null. The rest of the check is as strict as before. `unit-tiers.ts` needs no change, as it already lists a unit with a null tier under both foundation and higher.

Run these from the repository root, stopping if one fails:

```sh
# 1. Confirm the template change, and see what the download changed
git status --short
git diff -- packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk apps/oak-search-cli/bulk-downloads

# 2. Regenerate the schemas from the template
pnpm --filter @oaknational/sdk-codegen generate:bulk

# 3. Run the check again
pnpm vocab-gen --dry-run

# 4. Build and test
pnpm build
pnpm test

# 5. Refresh the generated search test data (same environment keys as the download)
pnpm --filter @oaknational/search-cli bulk:codegen

# 6. Review, then commit
git status --short
git add -u
git diff --cached --stat
git commit -m "fix(codegen): tier may be null, as the published schema says"

# 7. List the search scripts, to find the one that loads the data
pnpm --filter @oaknational/search-cli run
```

- **Step 3:** it must report `Files processed` as 32. The check stops at the first bad file, so another failure may appear once maths passes. If so, send me the output and don't loosen anything to get past it.
- **Step 4:** code outside this folder may not expect a null tier. If the build or tests fail on that, send me the error.
- **Step 6:** `git add -u` only stages files git already tracks. Add any new generated files by name, and unstage anything unrelated.
- **Step 7:** the load command isn't in this folder. If it isn't obvious from the list, send me the list before running one. After loading, search for "standard form" and "compound measures" under both tiers to confirm that teachers will see them.
