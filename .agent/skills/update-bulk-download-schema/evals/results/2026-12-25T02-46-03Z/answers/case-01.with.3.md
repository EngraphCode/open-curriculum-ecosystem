I haven't got the file through, and I changed nothing: **maths-secondary.json breaks Oak's own published format, so the fix has to come from Oak.** Your best chance before four is a fresh download, as this one dates from 7 December and Oak may have corrected it since.

Four units have `tier: null`. Oak's schema says tier must be Higher or Foundation, or be left out when a unit is taught to both. If we let null through, `apps/oak-search-cli/src/unit-tiers.ts` would list all four under both tiers, though their web addresses each name just one. I also wouldn't fill in the tier from the address, as that would be our guess stored as Oak's data.

**Commands, from the repository root**

1. Check for uncommitted work. The download overwrites `manifest.json`, `schema.json` and the files in `ground-truths/generated`, so continue only if any changes there are left over from the last download.
   ```
   git status --short
   ```
2. Download, then check:
   ```
   pnpm --filter @oaknational/search-cli bulk:download
   git diff -- apps/oak-search-cli/bulk-downloads/schema.json
   ls apps/oak-search-cli/bulk-downloads/*-{primary,secondary}.json | wc -l
   pnpm vocab-gen --dry-run
   ```
3. Commit only if the check passes and its `Files processed` equals the file count:
   ```
   git add apps/oak-search-cli/bulk-downloads/{manifest,schema}.json apps/oak-search-cli/ground-truths/generated
   git commit -m "chore(bulk): refresh bulk downloads"
   ```

Then run your usual load into search, which isn't in this folder. If the check fails, don't commit; send me the output and any schema diff. It stops at the first bad file, so others may fail too.

**If it still fails, for four o'clock**

The new maths units won't be in search. The team can try showing them on Oak's site instead. These are the addresses for the four failing units, which I haven't been able to open, so test them first:

- [Compound measures (Higher)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/compound-measures)
- [Sampling and bias (Higher)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/sampling-and-bias)
- [Plans and elevations (Foundation)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-foundation/units/plans-and-elevations)
- [Standard form (Higher)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/standard-form)

**Report for Oak, if the fault is still there**

> Written by an AI agent. In the bulk download fetched on 7 December 2026, `maths-secondary.json` has `tier: null` on four units: `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form` (sequence positions 31, 32, 36 and 40, counting from 0). The published schema requires `tier` to be an object, or to be left out when a unit is taught to both tiers. The units' canonical URLs each name one tier. Please supply the correct tier, or leave the field out if the unit is for both.

I haven't sent this. Update the date if the new download has the same fault. If you work on Oak's own repository, raise it as a ticket. If this is the Engraph fork, record it there, and the owner decides whether it goes to Oak.
