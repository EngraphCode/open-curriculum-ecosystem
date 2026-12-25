I can't properly get this file through, and I haven't changed any files. The mistake is in Oak's data, but your copy dates from 7 December, so **download it again first, as Oak may have fixed it since.**

**What's wrong:** four units in `maths-secondary.json` have `tier: null`. Oak's published schema says tier must be Higher or Foundation, or be left out when a unit is taught to both.

If I made the check accept null, `apps/oak-search-cli/src/unit-tiers.ts:5` would list all four under both tiers. Their web addresses say otherwise:

| Unit | Tier in its address |
| --- | --- |
| [compound-measures](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/compound-measures) | Higher |
| [sampling-and-bias](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/sampling-and-bias) | Higher |
| [plans-and-elevations](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-foundation/units/plans-and-elevations) | Foundation |
| [standard-form](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/standard-form) | Higher |

## Commands
Run these from the full repository's root, with no uncommitted changes. The download overwrites tracked files.

```sh
git status --short
pnpm --filter @oaknational/search-cli bulk:download
git diff -- apps/oak-search-cli/bulk-downloads/schema.json
ls apps/oak-search-cli/bulk-downloads/*-{primary,secondary}.json | wc -l
pnpm vocab-gen --dry-run
```

**If it passes**, `Files processed` matches the file count and the schema diff is empty, commit:

```sh
git add apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/ground-truths/generated
git commit -m "chore(bulk): refresh bulk downloads"
```

Then run your usual search load. The check doesn't update search, and the load command isn't in this folder.

**If it fails or the schema has changed**, don't commit or load; send me the output. The check stops at the first bad file, so others may have problems too.

## If it still fails before four
Search won't have the new maths units, so tell the maths team now. They can present from Oak's website instead, using the links above for these four. I haven't been able to open them, so have someone check them first.

Send this to Oak, if you're happy to:

> **Agent-drafted report:** In the bulk download of 2026-12-07, `maths-secondary.json` has `tier: null` at sequence positions 31 (compound-measures), 32 (sampling-and-bias), 36 (plans-and-elevations) and 40 (standard-form). The published schema requires a tier object, or no `tier` field if the unit is taught to both. The canonical URLs suggest Foundation for plans-and-elevations and Higher for the other three. Please correct the export and tell us when it is available.
