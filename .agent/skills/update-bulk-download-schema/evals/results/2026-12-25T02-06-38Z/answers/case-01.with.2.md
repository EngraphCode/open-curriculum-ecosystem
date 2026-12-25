The December maths file can't go through as it is, and I haven't changed any files. There is one thing to try before four: that download is from 7 December, so Oak may have fixed the file since.

**What's wrong:** four units in `maths-secondary.json` have `tier: null`. Oak's published schema says `tier` must be Higher or Foundation, or be left out when a unit is taught to both. Our check matches that, so the fault is in Oak's data.

If I let null through, `apps/oak-search-cli/src/unit-tiers.ts:5` would list all four under both tiers. Their own web addresses say otherwise:

| Unit | Tier in its address |
| --- | --- |
| [compound-measures](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/compound-measures) | Higher |
| [sampling-and-bias](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/sampling-and-bias) | Higher |
| [plans-and-elevations](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-foundation/units/plans-and-elevations) | Foundation |
| [standard-form](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/standard-form) | Higher |

**Run these in order, from the repository root:**

1. Check for uncommitted work. The download overwrites `manifest.json`, `schema.json` and the generated ground truths, so stop if there are changes you want to keep.
   ```
   git status --short
   ```
2. Download again. This needs your usual Oak, Elasticsearch and search API keys.
   ```
   pnpm --filter @oaknational/search-cli bulk:download
   ```
3. See whether Oak changed the schema. If this prints anything, send it to me before going on.
   ```
   git diff -- apps/oak-search-cli/bulk-downloads/schema.json
   ```
4. Count the data files, then run the check.
   ```
   ls apps/oak-search-cli/bulk-downloads/*-primary.json apps/oak-search-cli/bulk-downloads/*-secondary.json | wc -l
   pnpm vocab-gen --dry-run
   ```
5. **Only if the check passes** and its `Files processed` equals that count, commit, then run your usual ingest. The ingest command isn't in this copy.
   ```
   git add apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/ground-truths/generated
   git commit -m "chore(bulk): refresh bulk download"
   ```

**If it fails on `tier` again**, don't commit or ingest. Search stays on last month's lessons, without the new units in this file. I wouldn't ingest the other files alone today, because I can't tell from this copy whether that would remove secondary maths from search. The check also stops at the first bad file, so others may fail too.

For four o'clock, warn the maths team now and have them open the units on Oak's site. The links above cover the four faulty units; I haven't checked that they open.

**Report for Oak, if the fault is still there:**

> Drafted by an AI agent. In the bulk download fetched 2026-12-07T08:12:40Z, `maths-secondary.json` has `tier: null` at sequence positions 31, 32, 36 and 40 (compound-measures, sampling-and-bias, plans-and-elevations, standard-form). The published schema requires an object with `tierSlug` and `tierTitle`, or no `tier` field. The canonical URLs suggest Higher for all but plans-and-elevations, which suggests Foundation. Please correct the tiers and republish the file.

If you work on a fork, check with its owner before sending this to Oak.
