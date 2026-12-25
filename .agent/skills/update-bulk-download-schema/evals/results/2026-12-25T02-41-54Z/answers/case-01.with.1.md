I've made edits that should get the maths file through the check, but nothing has been run yet. These commands don't update live search: that needs your usual load step, which isn't in this folder.

**The cause:** four units in `maths-secondary.json` have `tier: null`: compound-measures, sampling-and-bias, plans-and-elevations and standard-form. Oak's published schema allows a tier or no `tier` field, but not null, so this is a fault in their data.

**What I changed**
- **Check** (`schema-templates-part3.ts`): it accepts a null tier only if the unit's URL names higher or foundation. Everything else is as strict as before.
- **Tier filter** (`unit-tiers.ts`): these units take their tier from the URL. Otherwise all four would have shown under both tiers.
- **Fault report** (`upstream-defect-null-tier.md`, beside the template): this is ready for you to send to Oak. I haven't sent it.

**Run these from the repository root, stopping if one fails**

1. Test my assumption that the URL gives the right tier:
   ```sh
   node -e 'const c={};for(const u of require("./apps/oak-search-cli/bulk-downloads/maths-secondary.json").sequence){if(u.keyStageSlug!=="ks4")continue;const k=(u.tier===null?"null":u.tier?u.tier.tierSlug:"left out")+" | "+u.canonicalUrl.split("/")[5];c[k]=(c[k]||0)+1}console.table(c)'
   ```
   `higher` rows should have only higher URLs, and `foundation` rows only foundation URLs. If they don't, or any `left out` row has a higher or foundation URL, stop and send me the table.

2. Regenerate and check:
   ```sh
   pnpm --filter @oaknational/sdk-codegen generate:bulk
   pnpm vocab-gen --dry-run
   ```
   `Files processed` should equal the number of `-primary.json` and `-secondary.json` files. The check stops at the first bad file, so another could still fail. If so, send me the output.

3. Build, refresh the generated search files, and test:
   ```sh
   pnpm build
   pnpm --filter @oaknational/search-cli bulk:codegen
   pnpm test
   ```
   `bulk:codegen` needs the same environment variables as the download. The build may flag other code that doesn't expect a null tier; send me any errors.

4. Review and commit:
   ```sh
   git status
   git add packages/sdks/oak-sdk-codegen apps/oak-search-cli
   git diff --cached --stat
   git commit -m "fix(codegen): accept null tier on units whose URL names the tier"
   ```

Then run your usual load step. Before four, search for all four units with the tier filter on: plans-and-elevations should appear only under foundation, and the other three only under higher. If you're unsure of the load command, send me `apps/oak-search-cli/package.json` now.
