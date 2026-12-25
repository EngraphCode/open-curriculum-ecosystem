I've fixed the cause of the failure shown in your output, but I haven't run anything. **Passing the check won't update search by itself: the lessons still have to be loaded into it, and that command isn't in this folder.** Find it, or whoever runs it, now so you're ready for four.

**Cause:** four maths units (compound measures, sampling and bias, plans and elevations, standard form) have `tier: null`. Oak's published schema allows this and says it means the unit is taught to both tiers. Our check only allowed `tier` to be left out.

**Change:** in `schema-templates-part3.ts`, `tier` can now also be `null`. Everything else is as strict as before. `unit-tiers.ts` needs no change: it already lists units with no tier under both foundation and higher.

Run these from the root of the full repository, with this edit on `chore/bulk-refresh`. Stop if one fails. Don't download again first, as that could change the data.

1. Regenerate the schemas and rerun the check:
   ```sh
   pnpm --filter @oaknational/sdk-codegen generate:bulk
   pnpm vocab-gen --dry-run
   ```
   The check stops at the first bad file, so another could still fail. It counts as a pass only if `Files processed` matches this count:
   ```sh
   ls apps/oak-search-cli/bulk-downloads/*-primary.json apps/oak-search-cli/bulk-downloads/*-secondary.json | wc -l
   ```

2. Build, refresh the ground-truth files that go with the download, and test:
   ```sh
   pnpm build
   pnpm --filter @oaknational/search-cli bulk:codegen
   pnpm test
   ```
   `bulk:codegen` may need the same environment keys as the download. The build may also flag code outside this folder that doesn't expect a null tier.

3. Review, then commit:
   ```sh
   git status
   git diff
   git add packages/sdks/oak-sdk-codegen apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/ground-truths/generated
   git diff --cached --stat
   git commit -m "fix(codegen): tier may be null, as the published schema says"
   ```

4. Load the new data into search with your usual command. Then search for "standard form" and "compound measures" with each tier filter on, and check the new GCSE units appear before the demo.

If any step fails, paste the output here. If it's another file failing the check, I'll compare it with the published schema too.
