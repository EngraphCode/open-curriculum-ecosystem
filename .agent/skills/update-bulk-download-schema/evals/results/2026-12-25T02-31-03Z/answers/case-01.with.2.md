I haven't changed any files, and the maths file you have shouldn't go in. **The one route to getting it in before four is a fresh download**, in case Oak has fixed the file since yours was taken on 7 December.

**What's wrong:** four units in `maths-secondary.json` have `tier: null`. Oak's published schema says `tier` must be a full tier or be left out, and leaving it out means the unit is taught to both tiers. Our check matches that, so the fault is in Oak's data.

If I let null through, `apps/oak-search-cli/src/unit-tiers.ts:5` would list all four under both Foundation and Higher. Their own web addresses each name just one:

| Unit | Tier in its address |
| --- | --- |
| compound-measures | Higher |
| sampling-and-bias | Higher |
| standard-form | Higher |
| plans-and-elevations | Foundation |

**Run these in order from the repository root:**

```sh
git status --short
```
Commit or stash any changes you want to keep, because the next command overwrites tracked files.

```sh
pnpm --filter @oaknational/search-cli bulk:download
git diff -- apps/oak-search-cli/bulk-downloads/schema.json
pnpm vocab-gen --dry-run
ls apps/oak-search-cli/bulk-downloads/*-{primary,secondary}.json | wc -l
```

- **If it passes**, and `Files processed` matches the last number, commit:
  ```sh
  git add apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/ground-truths/generated
  git commit -m "chore(bulk): refresh bulk download"
  ```
  Then run your usual search ingest. Its command isn't in this copy, so I can't give it to you.
- **If it fails**, or the schema diff shows a change, send me the output and don't commit.

**If the same error comes back**, the file stays out until Oak fixes it. Search will keep serving last month's lessons, without anything new in secondary maths. Tell the maths team now so they can plan for that. They could show the four units on Oak's site using the addresses in `check-output.txt`, but open them first, as I haven't been able to check them.

**Report for Oak, if the error comes back:**

> *Drafted by an AI agent.* In the bulk download, `maths-secondary.json` has `tier: null` on four units: `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form` (`sequence` indexes 31, 32, 36 and 40). The published schema requires `tier` to be an object with `tierSlug` and `tierTitle`, or to be left out when the unit is taught to both tiers. The canonical URLs point to Higher for all but `plans-and-elevations`, which points to Foundation. Please correct the tiers and republish the file. First seen in the download of 2026-12-07.
