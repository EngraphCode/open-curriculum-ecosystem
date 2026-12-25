I've made the fix, but nothing has been run yet. **Committing it won't update search on its own:** the new data still has to be loaded into search before four, and that command isn't in this folder.

**Cause:** four KS4 maths units have `tier: null`: `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form`. Oak's published schema allows this and says it means the unit is taught to both tiers. Our check only allowed the tier to be left out, so the data is fine and our template was wrong.

**Change:** `tier` can now be null in `schema-templates-part3.ts`, and the check is otherwise as strict as before. `tiersOf` in `unit-tiers.ts` already lists these units under both foundation and higher, so it needs no edit.

Run these from the repository root, stopping if one fails:

```sh
# 1. Regenerate the schemas from the template
pnpm --filter @oaknational/sdk-codegen generate:bulk

# 2. Count the data files, then rerun the check
ls apps/oak-search-cli/bulk-downloads/*-{primary,secondary}.json | wc -l
pnpm vocab-gen --dry-run

# 3. Build, and look for other code that reads tier
pnpm build
git grep -nE '\btier\b|tierS(lug|chema)' -- '*.ts'

# 4. Regenerate the ground-truth files, then test
pnpm --filter @oaknational/search-cli bulk:codegen
pnpm test

# 5. Review, then commit
git status --short
git diff --stat
git add packages/sdks/oak-sdk-codegen apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/ground-truths/generated
git diff --cached --stat
git commit -m "fix(codegen): tier may be null, as the published schema says"
```

- **Step 2:** `Files processed` must equal the file count. The check stops at the first bad file, so another could still fail after maths. If so, send me the output.
- **Step 3:** look for code that uses `unit.tier.` without allowing for null. I could only check `unit-tiers.ts`.
- **Step 4:** `bulk:codegen` needs `OAK_API_KEY`, `ELASTICSEARCH_URL`, `ELASTICSEARCH_API_KEY` and `SEARCH_API_KEY` set.
- **Step 5:** check that only expected files are staged before you commit.

Then run your usual search load. If you don't have the command, send me the `scripts` section of `apps/oak-search-cli/package.json` and I'll help you find it. Before the demo, search for those four units and check that each appears under both the foundation and higher filters.

The download is dated 7 December. I'd use it for today, because downloading again could bring in new changes just before the demo.
