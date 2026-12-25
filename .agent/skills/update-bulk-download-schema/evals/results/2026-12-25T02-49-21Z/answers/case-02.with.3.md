I've fixed the error that stopped `maths-secondary.json`, but nothing has been run yet. Search will also keep serving last month's lessons until you re-ingest the data after these checks.

**Cause:** four units (compound measures, sampling and bias, plans and elevations, standard form) have `tier: null`. Oak's published schema allows this for units taught to both tiers, but our template only allowed a tier to be present or missing.

**Fix:** `tier` now accepts null too, in `schema-templates-part3.ts:60`. Everything else is as strict as before. `tiersOf` in `unit-tiers.ts` already handles null correctly, so these units will show under both foundation and higher.

Run these from the repository root, stopping if one fails:

```sh
# 1. Regenerate the schemas from the template
pnpm --filter @oaknational/sdk-codegen generate:bulk

# 2. Run the check again (writes nothing)
pnpm vocab-gen --dry-run

# 3. Rebuild, then refresh the ground-truth files
pnpm build
pnpm --filter @oaknational/search-cli bulk:codegen

# 4. Test
pnpm test

# 5. Review before committing
git status
git diff
```

- **Step 2:** it should exit cleanly with `Files processed` at 32, provided all 32 downloaded files are `-primary.json` or `-secondary.json`. The check stops at the first bad file, so another file could still fail. If so, send me the output.
- **Step 3:** `pnpm build` may flag other code that assumes `tier` is never null, as I only have part of the branch. Send me any such errors too.

If it all passes, commit:

```sh
git add packages/sdks/oak-sdk-codegen apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/ground-truths/generated
git commit -m "fix(codegen): tier may be null, as the published schema says"
```

**Before four o'clock:** run your usual search ingest. Its command isn't in this folder, so send me the search CLI's `package.json` if you'd like help finding it. Then search for "compound measures" and "standard form" with each tier filter on.

The download is dated 7 December, so anything Oak has published since won't be in it. If the maths team needs something newer, download again before step 1.
