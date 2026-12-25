I've made edits that should get the four maths units past the check, but nothing has been run yet. The fault is in Oak's data: those units have `"tier": null`, which Oak's published schema doesn't allow.

- **Check:** it now accepts a null tier, marked as an upstream defect. Everything else is as strict as before.
- **Search:** a missing tier means "taught to both", and the old code would have treated null the same way. `tiersOf` now takes the tier from the unit's URL: Foundation for plans-and-elevations, Higher for the other three. If the URL names no tier, it stops with an error.
- **Report:** I wrote up the defect in `upstream-defect-null-tier.md`, beside the template. It hasn't been sent to Oak; that's your decision.

Run these from the repository root, in order, stopping if one fails:

```sh
# 1. Do the URLs agree with the tiers?
jq -r '.sequence[] | select(.keyStageSlug=="ks4") | [(if has("tier") then (.tier.tierSlug // "null") else "absent" end), (.canonicalUrl | split("/programmes/")[1] | split("/")[0])] | @tsv' apps/oak-search-cli/bulk-downloads/maths-secondary.json | sort | uniq -c

# 2. Regenerate the schemas and rerun the check
pnpm --filter @oaknational/sdk-codegen generate:bulk
pnpm vocab-gen --dry-run

# 3. Find other code that reads tier
git grep -nE '\btier\b' -- apps packages ':!*.json' ':!*/generated/*'

# 4. Build, refresh the ground-truth files, test
pnpm build
pnpm --filter @oaknational/search-cli bulk:codegen
pnpm test

# 5. See what to commit
git status --short
git diff --stat
```

- **Step 1:** `higher` rows should show only a `ks4-higher` programme, and `foundation` rows only `ks4-foundation`. If they don't, or if `absent` rows also name a tier, the URL isn't reliable evidence. Stop and send me the output.
- **Step 2:** the check stops at the first bad file, so another may fail after maths. It has passed only if `Files processed` says 32, the number of files downloaded.
- **Step 3:** most of the code isn't in this copy. Send me any other place that treats an empty tier as "both", because it would need the same fix.
- **Step 4:** `bulk:codegen` needs the search CLI's usual environment keys.

Commit the three files I changed, plus any tracked generated files from steps 2 and 4.

**Before four:** committing may not update search by itself. The command that loads the data into search isn't in this folder, so run your usual one after the tests pass. Then search for all four units with the tier filter on, and check that each appears only under its own tier.
