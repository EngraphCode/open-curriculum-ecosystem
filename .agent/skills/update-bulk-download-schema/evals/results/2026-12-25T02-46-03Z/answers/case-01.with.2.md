I haven't changed any files, and I can't safely get this download through as it stands. The fault is in Oak's data, but **your copy is from 7 December, so download it again first** in case Oak has fixed it.

**What's wrong**

Four units in `maths-secondary.json` have `tier: null`. Oak's published schema says tier must be Higher or Foundation, or be left out when a unit is taught to both.

If I made the check accept null, `apps/oak-search-cli/src/unit-tiers.ts:5` would list all four under both tiers. Their web addresses each name just one, so teachers filtering by tier would get wrong results.

**Commands, from the repository root**

1. Run `git status --short`. The download overwrites tracked files, so commit or stash anything you want to keep.
2. Download again, with your usual Oak and Elasticsearch keys set:
   ```
   pnpm --filter @oaknational/search-cli bulk:download
   ```
3. Check for a schema change. If this prints anything, stop and send it to me:
   ```
   git diff -- apps/oak-search-cli/bulk-downloads/schema.json
   ```
4. Count the files, then run the check:
   ```
   ls apps/oak-search-cli/bulk-downloads/*-{primary,secondary}.json | wc -l
   pnpm vocab-gen --dry-run
   ```

**If it passes** and `Files processed` matches the count, review and commit the refreshed files, then run your usual indexing step. That command isn't in this folder. Search won't change until indexing is done.

**If it fails on the same nulls**, don't index or commit. The new maths units won't be in search by four. The check stops at the first bad file, so others could also have problems.

**For the four o'clock session**

The team can open these four units directly on Oak's site. I haven't been able to test the links, so try them beforehand:

- [Compound measures (Higher)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/compound-measures)
- [Sampling and bias (Higher)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/sampling-and-bias)
- [Plans and elevations (Foundation)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-foundation/units/plans-and-elevations)
- [Standard form (Higher)](https://www.thenational.academy/teachers/programmes/maths-secondary-ks4-higher/units/standard-form)

**Report for Oak, if the fresh copy still fails**

> *Drafted by an AI agent.* In the bulk download fetched on 7 December 2026, four units in `maths-secondary.json` have `tier: null`: `compound-measures`, `sampling-and-bias`, `plans-and-elevations` and `standard-form` (sequence positions 31, 32, 36 and 40, counting from 0). The published schema requires an object with `tierSlug` and `tierTitle`, or no `tier` field for units taught to both tiers. The canonical URLs place `plans-and-elevations` in Foundation and the other three in Higher. Please correct the tier values and republish the file.

Update the date to match the new download. If you're on Oak's own team, raise it as a ticket. If this is a fork, record it in the fork's own records and let its owner decide whether to send it to Oak.
