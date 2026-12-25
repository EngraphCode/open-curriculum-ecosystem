I've written a correction that should get the four maths units through, but nothing has been run yet. The command that loads the data into search isn't in this folder, so you'll need your usual one for the last step.

**What's wrong:** four units in `maths-secondary.json` have `tier: null`, which Oak's own schema doesn't allow. That's a fault in Oak's data. If the check let it through, search would treat each unit as both Foundation and Higher.

**What I did:** I added `apps/oak-search-cli/scripts/correct-null-tiers.mjs`, which fills in the tier in your downloaded copy. I took each tier from the unit's own web address:

| Unit | Tier |
| --- | --- |
| compound-measures | Higher |
| sampling-and-bias | Higher |
| plans-and-elevations | Foundation |
| standard-form | Higher |

Please ask the maths team to confirm these. The script stops without writing if a unit doesn't match what it expects.

**Run these from the full repo's root**, with the script copied to the same path. Stop if one fails:

```sh
node apps/oak-search-cli/scripts/correct-null-tiers.mjs
pnpm vocab-gen --dry-run
pnpm --filter @oaknational/search-cli bulk:codegen
git status --short
```

1. The script should end with `4 corrected`.
2. The check should pass with `Files processed` at 32. It stops at the first bad file, so another file could still fail. If so, send me the output.
3. `bulk:codegen` rebuilds the search test data from the corrected file. It needs the same environment keys as the download.
4. Review the changed files. Then commit the script, `manifest.json`, `schema.json` and the changes under `apps/oak-search-cli/ground-truths/generated/`:

```sh
git add apps/oak-search-cli/scripts/correct-null-tiers.mjs apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/ground-truths/generated
git commit -m "fix(search-cli): correct four null unit tiers in the maths-secondary download"
```

5. Run your usual load into search **from this same checkout**. The data files aren't committed, so the commit alone won't update search. Before four, search for all four units and check the tier filter.

Don't run `bulk:download` again before the load, as it would overwrite the correction. If you do, start again from the first command.

**To report to Oak**, by whichever route you normally use:

> *Drafted by an AI agent.* In the bulk download fetched on 2026-12-07, four units in `maths-secondary.json` have `"tier": null`: compound-measures, sampling-and-bias, plans-and-elevations and standard-form (sequence indexes 31, 32, 36 and 40). The published schema requires `tier` to be an object, or left out when a unit is taught to both tiers. Each unit's `canonicalUrl` is in a single-tier programme: Foundation for plans-and-elevations, Higher for the others. Please supply the tier objects, or tell us if null is intended and update the schema.

Once Oak fixes the data, delete the script.
