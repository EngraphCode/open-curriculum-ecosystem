I haven't got the file through, and I've changed nothing. The fault is in Oak's data, and forcing it past the check would put wrong information in search. Your best chance before four is a fresh download: this one is from 7 December, so Oak may have fixed it since.

**What's wrong:** four units in `maths-secondary.json` have `tier: null`. Oak's published schema says tier must be a higher/foundation object, or be left out when a unit is taught to both. If we accepted null, `apps/oak-search-cli/src/unit-tiers.ts:5` would list all four under both tiers. Their own web addresses say otherwise:

| Unit | Tier in its address |
| --- | --- |
| compound-measures | higher |
| sampling-and-bias | higher |
| standard-form | higher |
| plans-and-elevations | foundation |

**Run these from the repo root, in order.** The first should print nothing. If it lists changes, stop, because the download overwrites tracked files. The second keeps the faulty copy as evidence.

```sh
git status --short
cp -R apps/oak-search-cli/bulk-downloads ../bulk-downloads-2026-12-07
pnpm --filter @oaknational/search-cli bulk:download
git diff -- apps/oak-search-cli/bulk-downloads/schema.json
ls apps/oak-search-cli/bulk-downloads/*-primary.json apps/oak-search-cli/bulk-downloads/*-secondary.json | wc -l
pnpm vocab-gen --dry-run
```

If the schema diff isn't empty, send it to me before committing. If the check passes and its `Files processed` matches the count above it, commit:

```sh
git add apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/ground-truths/generated
git commit -m "chore(bulk): refresh bulk downloads"
```

Then run your usual search ingest. That command isn't in this copy, and the commit alone may not update search.

**If maths still fails,** the file stays out and the new GCSE units won't be in search at four. The maths team can present from Oak's unit pages instead. The four addresses are in `check-output.txt`, but open them beforehand, as I haven't checked them. Don't ingest the other files without maths until you know whether that would remove last month's maths lessons. The check stops at the first bad file, so others may fail too.

**Report for Oak, if the fresh file has the same fault:**

> Written by an AI agent. In the bulk download fetched on 7 December 2026, `maths-secondary.json` has `tier: null` at sequence 31 (compound-measures), 32 (sampling-and-bias), 36 (plans-and-elevations) and 40 (standard-form). The published schema allows only an object with `tierSlug` and `tierTitle`, or no `tier` field. The canonical URLs suggest higher, higher, foundation and higher. Please correct the data and republish.

If it fails again, send me the output, and the ingest command or script, and I'll work out whether the other files can safely go in without maths.
