I've made two edits that should get the new download through the check, but nothing has been run yet. You'll also need to re-index before search shows the new lessons.

**The cause:** four units in `maths-secondary.json` have `tier: null`. Oak's published schema only allows a real tier, or no tier when the unit is taught to both.

**The changes**
- **`schema-templates-part3.ts`:** the check now accepts a null tier. The other rules are unchanged.
- **`apps/oak-search-cli/src/unit-tiers.ts`:** a null tier would have counted as "both", so Higher units would have appeared under Foundation too. The tier is now read from the unit's URL:
  - **Higher:** compound-measures, sampling-and-bias, standard-form
  - **Foundation:** plans-and-elevations

  If a future null-tier unit has no tier in its URL, this code stops with an error naming the unit.

**Run these from the repo root, stopping if one fails:**

```sh
pnpm --filter @oaknational/sdk-codegen generate:bulk
pnpm vocab-gen --dry-run
pnpm build
pnpm test
git grep -nE '\.tier\b|tierSlug' -- '*.ts'
git status --short
```

- **Dry run:** this is the check that failed. It may have stopped at the first bad file, so if another error appears, send it to me.
- **`git grep`:** this looks for other code that uses `tier`, as most of the code isn't in this copy. Anything that treats null as "both" needs the same fix, so send me any matches you're unsure about before you re-index.

**Then commit:**

```sh
git add packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/schema-templates-part3.ts apps/oak-search-cli/src/unit-tiers.ts
git commit -m "fix(codegen): accept a null tier in the bulk download and read it from the unit URL"
```

Before committing, also add the regenerated `bulk-schemas.ts` and the download files if `git status` lists them.

**Re-index before four:** the re-index command isn't in this folder. This lists the search app's scripts:

```sh
pnpm --filter @oaknational/search-cli run
```

Send me the list if it isn't obvious which one to use. Afterwards, search for the four units with the tier filter on. Each should appear only under its own tier.

It's also worth telling Oak about the null tiers, since their file breaks their own schema.
