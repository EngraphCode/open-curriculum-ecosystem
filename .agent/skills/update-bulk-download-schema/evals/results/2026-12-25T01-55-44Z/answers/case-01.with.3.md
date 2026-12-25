I've made the edits to let the maths file through, but nothing has been run yet. **Passing the check won't update search by itself**: you still need to run your usual ingest afterwards, and that command isn't in this folder.

**Cause:** four GCSE maths units arrive with `tier: null`: `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form`. Oak's published schema requires a real tier, or no `tier` field if the unit is taught to both. This is a fault in Oak's data, not in your branch.

**What I changed**
- **The check** (`schema-templates-part3.ts`) now accepts a null tier on any unit, as a marked temporary exception. Everything else stays strict.
- **Tier filter** (`unit-tiers.ts`): without this change, all four units would have appeared under both Foundation and Higher. They now appear only under the tier in their URL: `plans-and-elevations` under Foundation, the other three under Higher.
- **Defect report** (`upstream-defect-null-tier.md`, beside the template) is a draft for Oak. It hasn't been sent, so please file it wherever your team tracks these and add the ticket number.

**Run from the repository root, stopping if one fails**

```sh
pnpm --filter @oaknational/sdk-codegen generate:bulk
pnpm build
pnpm vocab-gen --dry-run
pnpm --filter @oaknational/search-cli bulk:codegen
pnpm test
git status
```

- **`build`** may show type errors where other code doesn't expect a null tier. I can't see that code, so send me any errors. Don't fix them by treating null as "both tiers".
- **`vocab-gen --dry-run`** must report `Files processed` as 32. It stops at the first bad file, so another problem could still be hiding behind this one. If so, send me the output.
- **`bulk:codegen`** needs the same environment variables as the download.

Then review the changes and commit them, including the regenerated files, `schema.json` and `manifest.json` if `git status` lists them:

```sh
git add packages/sdks/oak-sdk-codegen apps/oak-search-cli
git diff --cached
git commit -m "fix(codegen): carry null unit tier as a documented upstream defect"
```

After the ingest, search for the four units with each tier filter on before four o'clock.

**Ask the maths team:** is each of the four units really for only the tier in its URL? The URL is good evidence but not proof. A unit taught to both would be missing from the other tier's filter.
