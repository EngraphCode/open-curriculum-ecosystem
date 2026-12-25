I've written a repair for the four units that stop the check, but nothing has been run yet. The check itself is unchanged.

**What's wrong:** Oak's file gives compound measures, sampling and bias, plans and elevations, and standard form an empty tier (`null`), which Oak's own schema doesn't allow. If the check let that through, search would show all four under both Foundation and Higher. Their web addresses say plans and elevations is Foundation and the other three are Higher.

**The repair:** `apps/oak-search-cli/scripts/repair-maths-secondary-tiers.mjs` fills in those tiers in your downloaded copy. It writes nothing unless exactly those four units are affected and web address and tier agree in every other unit in the file.

Run these from the repository root, on the checkout that has the download. Stop if any of them fails or prints something unexpected:

```sh
cp apps/oak-search-cli/bulk-downloads/maths-secondary.json /tmp/maths-secondary.original.json
node apps/oak-search-cli/scripts/repair-maths-secondary-tiers.mjs
ls apps/oak-search-cli/bulk-downloads/*-{primary,secondary}.json | wc -l
pnpm vocab-gen --dry-run
pnpm --filter @oaknational/search-cli bulk:codegen
git status --short
git add apps/oak-search-cli/scripts/repair-maths-secondary-tiers.mjs apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/ground-truths/generated
git diff --cached --stat
git commit -m "fix(search-cli): repair four null tiers in the December maths download"
```

- **The check:** `Files processed` must equal the count from `ls`. It stops at the first bad file, so another could still fail. If so, send me the output.
- **`bulk:codegen`:** this rebuilds the search test data from the repaired file. It needs the same environment keys as the download.

**Before four:** passing the check doesn't update search. You still need to run your usual load into search, which isn't in this folder, so I can't give you that command. Load from this same checkout and don't download again first, as that would overwrite the repair. If the load runs elsewhere with its own download, run the repair there too. Then search for all four units, filtering by tier.

**Report for Oak**, to file wherever you record upstream problems:

> Written by an AI agent. In the bulk download of 2026-12-07, `maths-secondary.json` has `tier: null` on four units: compound-measures, sampling-and-bias, plans-and-elevations and standard-form. The published schema requires a tier object, or no `tier` field when a unit is taught to both. The canonical URLs indicate Foundation for plans-and-elevations and Higher for the other three. Please confirm those tiers and correct the export.

Until Oak fixes this, each new download will need the repair again. Once it's fixed, the script will refuse to run and can be deleted.
