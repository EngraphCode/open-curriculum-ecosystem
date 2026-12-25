I've fixed what stopped the check, but nothing has been run yet. **Search will keep serving last month's lessons until you also load the new data.** The load command isn't in this folder.

**Cause:** four units in `maths-secondary.json` have `tier: null`: compound-measures, sampling-and-bias, plans-and-elevations and standard-form. Oak's published schema allows this, and says it means the unit is taught to both tiers. Our template only allowed a tier to be present or left out.

**Change:** `tier` can now also be null, in `schema-templates-part3.ts`. The rest of the check is as strict as before. `unit-tiers.ts` needs no change, as it already lists units with a null tier under both foundation and higher.

Run these from the repository root, stopping if one fails:

```sh
# 1. Regenerate the schemas from the template
pnpm --filter @oaknational/sdk-codegen generate:bulk

# 2. Rebuild, which may show up other code that doesn't expect null
pnpm build

# 3. Run the check again (writes nothing)
pnpm vocab-gen --dry-run

# 4. Regenerate the search ground truths, then test
pnpm --filter @oaknational/search-cli bulk:codegen
pnpm test

# 5. Review, then commit
git status
git diff
git add packages/sdks/oak-sdk-codegen apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/ground-truths/generated
git commit -m "fix(codegen): tier may be null, as the published schema says"
```

- **Step 3:** it should report `Files processed` as 32, the number of data files downloaded. The check stops at the first bad file, so another failure could appear after this one. If so, send me the output.
- **Step 4:** `bulk:codegen` needs the same environment variables as your download did.
- **Step 5:** check that `git status` shows only changes you expect before you add them.

**Before four:** run your usual search ingest once step 3 passes with all 32 files and the build and tests are clean. If you don't have the command, send me `apps/oak-search-cli/package.json` and I'll look for it. Then search for "standard form" and "compound measures", with the foundation filter and then the higher one. Each unit should appear under both.
