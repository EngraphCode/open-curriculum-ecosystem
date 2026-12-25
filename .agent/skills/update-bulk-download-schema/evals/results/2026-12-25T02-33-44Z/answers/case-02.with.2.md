The file was right and our check was too strict, so I've changed the check. I haven't run anything, so the fix is untested until you run the commands below.

**Cause:** four maths units (`compound-measures`, `sampling-and-bias`, `plans-and-elevations`, `standard-form`) have `tier: null`. Oak's published schema allows that and says it means the unit is taught to both tiers. Our template only allowed a tier to be present or left out.

**Fix:** `tier` can now also be null, in `schema-templates-part3.ts:60`. The rest of the check is as strict as before. `unit-tiers.ts` needs no change: it already lists a unit with a null tier under both foundation and higher.

Run these from the root of your full checkout, with the edited template in place. Stop if any of them fails.

1. Regenerate the schemas, then run the check:

```sh
pnpm --filter @oaknational/sdk-codegen generate:bulk
pnpm vocab-gen --dry-run
ls apps/oak-search-cli/bulk-downloads | grep -cE -- '-(primary|secondary)\.json$'
```

The check's `Files processed` must equal the number printed by the last command. The check stops at the first bad file, so another could still fail after maths. If one does, send me the output.

2. Build, refresh the generated search data, and test:

```sh
pnpm build
pnpm --filter @oaknational/search-cli bulk:codegen
pnpm test
```

`bulk:codegen` needs `OAK_API_KEY`, `ELASTICSEARCH_URL`, `ELASTICSEARCH_API_KEY` and `SEARCH_API_KEY`, the same as the download did. The build may show other code that doesn't expect a null tier, as I only have part of the branch.

3. Stage and review:

```sh
git status --short
git add packages/sdks/oak-sdk-codegen apps/oak-search-cli
git diff --cached --stat
```

Expect the template, any tracked generated files, `schema.json` and `manifest.json`. Unstage anything unrelated, then commit:

```sh
git commit -m "fix(codegen): tier may be null, as the published schema says"
```

**Before four:** these commands don't update live search. You still need to run your usual search ingest, and deploy if your process needs it. That command isn't in this folder, so I can't give it to you. If you don't have it, send me the `scripts` section of `apps/oak-search-cli/package.json`.

Afterwards, search for all four units in live search, with the foundation filter and then the higher filter. They should appear under both.
