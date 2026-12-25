I've made the edits that should get the four refused maths units through, but nothing has been run yet. Passing the check won't update search by itself: you still need to load the data, and that command isn't in this folder.

**What was wrong:** `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form` arrive with `tier: null`. Oak's published schema doesn't allow that, so the fault is in their data.

**What I changed**
- **Check:** it now accepts a null tier, and is otherwise as strict as before.
- **Tier filter:** `tiersOf` would have listed these units under both tiers. It now uses the tier in each unit's URL: foundation for `plans-and-elevations`, higher for the other three.
- **Report:** `upstream-defect-null-tier.md`, next to the templates, describes the fault for Oak. It hasn't been sent, so please get it to them or to whoever handles that, and add the ticket number if there is one.

**Run these from the repository root, stopping if one fails:**

```sh
pnpm --filter @oaknational/sdk-codegen generate:bulk
pnpm vocab-gen --dry-run
pnpm build
pnpm --filter @oaknational/search-cli bulk:codegen
pnpm test
git grep -nE '\btier\b' -- apps packages ':!*generated*' ':!*.json'
git status
```

- **`vocab-gen`:** it must say `Files processed: 32`, matching your download. It stops at the first bad file, so another problem could still be hidden behind this one. If it fails again, send me the output.
- **`git grep`:** look for other code that reads a unit's `tier`. Anything that treats null as "both tiers" needs the same fix, so send me any you find.

**If all of that is clean, commit:**

```sh
git add -u
git add packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/upstream-defect-null-tier.md
git diff --cached --stat
git commit -m "fix(codegen): carry null unit tiers from the December bulk download"
```

`git add -u` stages every tracked change, so check the `--stat` list for anything unrelated before committing. It should include the refreshed `schema.json`, `manifest.json` and generated files if they changed.

**Before four:** run your usual search load, then search for the four units with the tier filter set to foundation and then higher. Each should appear only under its own tier.
