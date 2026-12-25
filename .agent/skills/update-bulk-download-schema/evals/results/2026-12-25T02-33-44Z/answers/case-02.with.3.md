I've fixed the cause of the failure, but nothing has been run yet. The new units won't be in search until the check passes and you load the data into search.

**Cause:** four maths units have `tier: null`: compound-measures, sampling-and-bias, plans-and-elevations and standard-form. Oak's published schema allows this, and says it means the unit is taught to both tiers. Our check only allowed the tier to be present or left out.

**Fix:** in `schema-templates-part3.ts`, `tier` can now also be null. The check is otherwise as strict as before. The tier filter in `unit-tiers.ts` already handles null, so these units will show under both Foundation and Higher.

Run these from the root of your full checkout on `chore/bulk-refresh`, with the edited file in place. Stop if any of them fails.

```zsh
# 1. Regenerate the schemas from the template
pnpm --filter @oaknational/sdk-codegen generate:bulk

# 2. Count the data files, then run the check
find apps/oak-search-cli/bulk-downloads -type f \( -name '*-primary.json' -o -name '*-secondary.json' \) | wc -l
pnpm vocab-gen --dry-run

# 3. Refresh the ground-truth files (needs the same environment keys as the download)
pnpm --filter @oaknational/search-cli bulk:codegen

# 4. Build and test
pnpm build
pnpm test

# 5. Review, then commit
git status --short
git diff --stat
git add -u packages/sdks/oak-sdk-codegen apps/oak-search-cli
git commit -m "fix(codegen): tier may be null, as the published schema says"
```

- **Step 2:** `Files processed` must match the file count, which should be 32 going by your download output. The check stops at the first bad file, so another file could still fail. If so, send me the output.
- **Step 4:** most of the code isn't in this folder, so I couldn't check everything that uses `tier`. If the build reports `tier` as possibly null somewhere, send me that too.
- **Step 5:** `git add -u` only stages files git already tracks. If `git status` shows new generated files that belong in the commit, add them by name.

**Before four:** after the commit, run your usual step to load the data into search. That command isn't in this folder, so I can't give it to you. Then search for `compound-measures` and `standard-form`, with the tier filter set to Foundation and then to Higher. Leave time for the load, as the demo depends on it.
