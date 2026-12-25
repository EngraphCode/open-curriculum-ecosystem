I haven't got the file through, and I've changed nothing. The fault is in Oak's data, so **the new units will only be in search by four if a fresh download has fixed it.**

Four units in `maths-secondary.json` have `"tier": null`. Oak's published schema requires a tier to be either a proper value or left out, and our check already matches that.

Letting null through would also give teachers wrong results. `apps/oak-search-cli/src/unit-tiers.ts:5` would list all four units under both Foundation and Higher, but their URLs each name one tier.

**Try a fresh download now**

Yours is dated 7 December, so Oak may have corrected it since. Run these from the repository root:

```sh
git status --short
```

Stash or commit any unrelated work first, as the download overwrites tracked files. It also needs the search CLI's usual environment keys.

```sh
pnpm --filter @oaknational/search-cli bulk:download
grep downloadedAt apps/oak-search-cli/bulk-downloads/manifest.json
git diff -- apps/oak-search-cli/bulk-downloads/schema.json
ls apps/oak-search-cli/bulk-downloads/*-{primary,secondary}.json | wc -l
pnpm vocab-gen --dry-run
```

**If it passes** and `Files processed` equals the file count, review the diff and commit:

```sh
git add apps/oak-search-cli/bulk-downloads/manifest.json apps/oak-search-cli/bulk-downloads/schema.json apps/oak-search-cli/ground-truths/generated
git commit -m "chore(bulk): refresh bulk download"
```

Then run your usual ingest, which isn't in this folder.

**If it fails**, send me the output and don't commit. If it's the same error, leave search as it is until after four. I can't tell whether ingesting without this file would remove the maths secondary lessons you have now. The check stops at the first bad file, so others could fail too.

**For the four o'clock session**

Tell the maths team now that the new units may not be in search. They can present from Oak's website instead. These are the four affected units; open each link beforehand, as I haven't checked them:

- [Compound measures (Higher)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/compound-measures)
- [Sampling and bias (Higher)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/sampling-and-bias)
- [Plans and elevations (Foundation)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-foundation/units/plans-and-elevations)
- [Standard form (Higher)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/standard-form)

**Report for Oak, if the fresh download still fails**

On Oak's own repository, raise this as a ticket. On the Engraph fork, record it in the fork's records and tell the coordinator instead.

> *Written by an AI agent.* In the bulk download of 2026-12-07, `maths-secondary.json` has `"tier": null` on four units: `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form` (sequence 31, 32, 36, 40). The published schema requires `tier` to be an object, or left out when a unit is taught to both tiers. Each unit's canonical URL names a single tier: Foundation for `plans-and-elevations`, Higher for the others. Please supply the correct tier objects, or confirm if the units are for both tiers and omit the field.
