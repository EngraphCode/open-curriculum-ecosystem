I've fixed the mismatch that stopped the four GCSE maths units, but nothing has been run yet. **These commands won't update search on their own**: the new download still has to be loaded into it before four.

The download is valid. Oak's published schema says a unit's `tier` can be null, meaning it's taught to both Foundation and Higher. Our check only accepted a tier or no field at all. I changed one line, plus a comment, in `schema-templates-part3.ts:59-60`, and the check is otherwise as strict as before. The one piece of search code in this folder that uses tiers, `unit-tiers.ts`, already lists null-tier units under both.

Run these in order from the repository root, stopping if one fails:

```sh
# 1. Rebuild the schemas from the edited template
pnpm --filter @oaknational/sdk-codegen generate:bulk

# 2. Rerun the check that failed
pnpm vocab-gen --dry-run

# 3. Count the data files
find apps/oak-search-cli/bulk-downloads \( -name '*-primary.json' -o -name '*-secondary.json' \) | wc -l

# 4. Build and test
pnpm build
pnpm test

# 5. See what changed
git status --short
git diff --stat
```

- **After step 2:** `Files processed` must equal the count from step 3. The check stops at the first bad file, so another problem could still appear. If it does, send me the output.
- **After step 4:** if the build reports `tier` as "possibly null", some code outside this folder needs a small change. Send me that too.

At step 5, expect the template, `manifest.json`, perhaps `schema.json`, and generated files, including those in `apps/oak-search-cli/ground-truths/generated/`. If that's all you see, commit:

```sh
git add -u
git status --short
git commit -m "fix(codegen): tier may be null, as the published schema says; the December download was refused"
```

`git add -u` skips new files, so if the second status shows a new generated file marked `??`, add it by name before committing.

**To get the units into search:** the load command isn't in this folder, so use your usual one once the check, build and tests pass. If you don't have it, send me `apps/oak-search-cli/package.json` and I'll look for it. Then search for "standard form" and "compound measures" with each tier filter to confirm they appear before the maths team presents.
