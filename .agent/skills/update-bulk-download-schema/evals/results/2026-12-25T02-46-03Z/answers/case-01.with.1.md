I haven't changed any files: the fault is in Oak's data, and I don't recommend forcing it through. The one route left before four is a fresh download, because this one is from 7 December, 18 days ago, and Oak may have fixed it since.

**What's wrong:** four units in `maths-secondary.json` have `tier: null`. Oak's published schema says `tier` must be Higher or Foundation, or be left out when a unit is taught to both.

If I let the null through, `apps/oak-search-cli/src/unit-tiers.ts:5` would list all four under both tiers. Their web addresses say otherwise:

| Unit | Tier in its address |
|---|---|
| [compound-measures](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/compound-measures) | Higher |
| [sampling-and-bias](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/sampling-and-bias) | Higher |
| [standard-form](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/standard-form) | Higher |
| [plans-and-elevations](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-foundation/units/plans-and-elevations) | Foundation |

**Run these from the repository root, one at a time.** Start from a clean tree, as the download overwrites tracked files. It also needs your usual Oak and Elasticsearch keys.

```sh
git status --short
pnpm --filter @oaknational/search-cli bulk:download
git diff -- apps/oak-search-cli/bulk-downloads/schema.json
ls apps/oak-search-cli/bulk-downloads/*-primary.json apps/oak-search-cli/bulk-downloads/*-secondary.json | wc -l
pnpm vocab-gen --dry-run
```

- **If it passes:** check that `Files processed` equals the file count and that the schema diff is empty. Then review and commit the refreshed files, and run your usual search ingest. That command isn't in this copy.
- **If the schema changed or the check fails:** don't commit or ingest. Send me the output. The check stops at the first bad file, so others may follow.

**If it still fails on these units,** the new maths secondary file stays out, and search won't have its new units at four. The maths team can present from the Oak pages instead. The links above cover only the four faulty units, and I haven't opened them, so test them and collect links for any others.

**Report to send Oak now, if you're happy with it:**

> *Drafted by an AI agent.* In the bulk download fetched 2026-12-07T08:12:40Z, `maths-secondary.json` has `tier: null` at sequence indexes 31, 32, 36 and 40 (`compound-measures`, `sampling-and-bias`, `plans-and-elevations`, `standard-form`). The published schema requires an object, or the field to be omitted when a unit is taught to both tiers. The canonical URLs indicate Higher, Higher, Foundation and Higher. Please correct the tiers and reissue the file.
