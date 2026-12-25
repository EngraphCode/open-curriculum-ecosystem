I've fixed what stopped the check, but nothing has been run yet. **Passing the check won't update search by itself.** You still need to run your usual search load before four, and its command isn't in this folder.

**Cause:** four maths units (compound measures, sampling and bias, plans and elevations, standard form) have `tier: null`. Oak's published schema allows this and says it means the unit is taught to both tiers. Our check only allowed the field to be left out.

**Fix:** one line in `packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/schema-templates-part3.ts` now accepts `null` too. Everything else is as strict as before. `unit-tiers.ts` needs no change: it already lists units without a tier under both Foundation and Higher.

Run these from the repository root, stopping if one fails:

```sh
# 1. Regenerate the schemas from the template
pnpm --filter @oaknational/sdk-codegen generate:bulk

# 2. Rerun the check (writes nothing)
pnpm vocab-gen --dry-run

# 3. Build
pnpm build

# 4. Refresh the ground-truth files (needs the same environment variables as the download)
pnpm --filter @oaknational/search-cli bulk:codegen

# 5. Test
pnpm test

# 6. See what changed
git status --short
```

- **At step 2:** `Files processed` should equal the number of `-primary.json` and `-secondary.json` files (the download reported 32 data files). The check stops at the first bad file, so another problem could still appear. If so, send me the output.
- **At step 3:** a type error about `tier` possibly being `null` means other code needs a small change. I can only see part of the code, so send me that too.

If everything passes, review the changes and commit:

```sh
git add packages/sdks/oak-sdk-codegen apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/ground-truths/generated
git diff --cached --stat
git commit -m "fix(codegen): tier may be null, as the published schema says"
```

**Then load search** the usual way. Before the demo, search for "compound measures" and "standard form", and check that each appears under both Foundation and Higher.

The download is dated 7 December. I'd use it as it is, because a fresh one could bring new problems before four.
