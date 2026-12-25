I haven't got the file through, and I've changed nothing here. The fault is in Oak's data, and loosening the check would put wrong tiers into search. **A fresh download is the best chance before four**, as yours dates from 7 December and Oak may have fixed it since.

Four units in `maths-secondary.json` have `tier: null`. Oak's published schema says `tier` must be a higher/foundation object, or be left out when a unit is taught to both. If we let null in, `apps/oak-search-cli/src/unit-tiers.ts:5` would list all four under both tiers, but their own links each name just one:

| Unit | Tier in its link |
|---|---|
| [compound-measures](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/compound-measures) | higher |
| [sampling-and-bias](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/sampling-and-bias) | higher |
| [plans-and-elevations](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-foundation/units/plans-and-elevations) | foundation |
| [standard-form](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/standard-form) | higher |

**1. Download again and check**

Run these from the repository root in a built checkout. If `git status` shows changes, commit or stash them first, because the download overwrites tracked files. It needs the same environment keys as before.

```sh
git status --short
pnpm --filter @oaknational/search-cli bulk:download
git diff -- apps/oak-search-cli/bulk-downloads/schema.json
pnpm vocab-gen --dry-run
find apps/oak-search-cli/bulk-downloads \( -name '*-primary.json' -o -name '*-secondary.json' \) | wc -l
```

If the schema diff shows changes, send it to me before committing, as the templates may need to change.

**2. Commit only if the check passes**

`Files processed` must also equal the count from the last command.

```sh
git add apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/ground-truths/generated
git commit -m "chore(bulk): refresh bulk download"
```

Then run your usual ingest, which isn't in this copy. Search won't change until that finishes.

**If it still fails on `tier`**

- **For four o'clock:** tell the maths team now that search may not have the new units, and have them present from Oak's unit pages. The links above cover the four failing units. I haven't opened them, so test them first.
- **For search:** `maths-secondary.json` stays out, so none of its new units will appear. Don't ingest the other files yet: I can't see whether that would keep last month's secondary maths or remove it. The check also stops at the first bad file, so later ones may have faults too.
- **For Oak:** here is a report for whoever handles your contact with them:

> *Drafted by an AI agent.* In the bulk download fetched 2026-12-07T08:12:40Z, `maths-secondary.json` has `tier: null` at sequence 31 (`compound-measures`), 32 (`sampling-and-bias`), 36 (`plans-and-elevations`) and 40 (`standard-form`). The published schema requires an object with `tierSlug` and `tierTitle`, or no `tier` field if the unit is taught to both tiers. The canonical URLs suggest higher, higher, foundation and higher. Please correct the data and republish.

If it fails again, send me the output and the ingest code, and I'll work out whether the other files can go in safely.
